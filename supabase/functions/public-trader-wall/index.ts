import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Content-Type": "application/json",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "GET") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: cors });

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return new Response(JSON.stringify({ error: "Service unavailable" }), { status: 503, headers: cors });

  const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supabase
    .from("selene_public_trader_profiles")
    .select("handle,display_name,bio,avatar_path,created_at")
    .eq("is_public", true)
    .eq("photo_public", true)
    .not("avatar_path", "is", null)
    .order("created_at", { ascending: false })
    .limit(24);

  if (error) return new Response(JSON.stringify({ error: "Unable to load public profiles" }), { status: 500, headers: cors });

  const profiles = await Promise.all((data ?? []).map(async (profile) => {
    const { data: signed } = await supabase.storage
      .from("selene-private-avatars")
      .createSignedUrl(profile.avatar_path, 1800);
    return {
      handle: profile.handle,
      display_name: profile.display_name,
      bio: profile.bio,
      avatar_url: signed?.signedUrl ?? null,
      joined_at: profile.created_at,
    };
  }));

  return new Response(JSON.stringify({ profiles, generated_at: new Date().toISOString() }), {
    status: 200,
    headers: { ...cors, "Cache-Control": "public, max-age=60, s-maxage=60" },
  });
});
