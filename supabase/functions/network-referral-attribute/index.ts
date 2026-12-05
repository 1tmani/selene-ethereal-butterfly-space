import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set([
  "https://www.seleneetherealbutterfly.space",
  "https://seleneetherealbutterfly.space",
  "http://localhost:3000",
  "http://127.0.0.1:5500",
]);

function response(body: Record<string, unknown>, status: number, origin: string | null) {
  const headers = new Headers({
    "Content-Type": "application/json",
    "Vary": "Origin",
  });
  if (origin && allowedOrigins.has(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Headers", "authorization, apikey, content-type, x-client-info");
    headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  }
  return new Response(JSON.stringify(body), { status, headers });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin");
  if (origin && !allowedOrigins.has(origin)) {
    return response({ error: "Origin not allowed" }, 403, null);
  }
  if (req.method === "OPTIONS") return response({ ok: true }, 200, origin);
  if (req.method !== "POST") return response({ error: "POST required" }, 405, origin);

  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) return response({ error: "Authentication required" }, 401, origin);

  const url = Deno.env.get("SUPABASE_URL") || "";
  let secretKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (!secretKey) {
    try {
      const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
      secretKey = String(secretKeys.default || "");
    } catch {
      secretKey = "";
    }
  }
  if (!url || !secretKey) {
    console.error("Referral attribution is missing server configuration");
    return response({ error: "Referral service unavailable" }, 503, origin);
  }

  const admin = createClient(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: authData, error: authError } = await admin.auth.getUser(token);
  const user = authData?.user;
  if (authError || !user) return response({ error: "Invalid session" }, 401, origin);

  const body = await req.json().catch(() => null);
  const code = String(body?.code || "").trim().toUpperCase();
  if (!/^[A-Z0-9]{10}$/.test(code)) {
    return response({ attributed: false, reason: "invalid_code" }, 200, origin);
  }

  const { data: referral, error: lookupError } = await admin
    .from("network_referral_codes")
    .select("id, owner_user_id")
    .eq("code", code)
    .maybeSingle();

  if (lookupError) {
    console.error("Referral code lookup failed", lookupError.message);
    return response({ error: "Referral service temporarily unavailable" }, 503, origin);
  }
  if (!referral) return response({ attributed: false, reason: "invalid_code" }, 200, origin);
  if (referral.owner_user_id === user.id) {
    return response({ attributed: false, reason: "self_referral" }, 200, origin);
  }

  const { data: existing, error: existingError } = await admin
    .from("network_referral_events")
    .select("id, referral_code_id")
    .eq("referred_user_id", user.id)
    .maybeSingle();

  if (existingError) {
    console.error("Referral event lookup failed", existingError.message);
    return response({ error: "Referral service temporarily unavailable" }, 503, origin);
  }
  if (existing) {
    return response({
      attributed: existing.referral_code_id === referral.id,
      reason: "already_attributed",
    }, 200, origin);
  }

  const { error: insertError } = await admin.from("network_referral_events").insert({
    referral_code_id: referral.id,
    referrer_user_id: referral.owner_user_id,
    referred_user_id: user.id,
    status: "pending",
  });

  if (insertError) {
    if (insertError.code === "23505") {
      return response({ attributed: false, reason: "already_attributed" }, 200, origin);
    }
    console.error("Referral event insert failed", insertError.message);
    return response({ error: "Referral service temporarily unavailable" }, 503, origin);
  }

  return response({ attributed: true, status: "pending" }, 200, origin);
});
