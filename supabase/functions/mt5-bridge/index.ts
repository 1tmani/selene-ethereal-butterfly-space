// Selene Prop MT5 telemetry bridge
// Deploy as Supabase Edge Function: mt5-bridge
// Required secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SELENE_MT5_BRIDGE_SECRET
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-selene-bridge-key",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return Response.json({ error: "POST required" }, { status: 405, headers: cors });

  const expected = Deno.env.get("SELENE_MT5_BRIDGE_SECRET");
  const supplied = req.headers.get("x-selene-bridge-key");
  let mismatch = expected && supplied && expected.length === supplied.length ? 0 : 1;
  if (mismatch === 0) {
    for (let i = 0; i < expected.length; i++) mismatch |= expected.charCodeAt(i) ^ supplied.charCodeAt(i);
  }
  if (!expected || !supplied || mismatch !== 0) {
    return Response.json({ error: "Unauthorized bridge" }, { status: 401, headers: cors });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body.login !== "string" || typeof body.server !== "string" ||
      !Number.isFinite(body.balance) || !Number.isFinite(body.equity) ||
      !Number.isFinite(body.floating_pnl) || body.balance < 0 || body.equity < 0) {
    return Response.json({ error: "Invalid MT5 telemetry payload" }, { status: 400, headers: cors });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

  const accountRef = body.login + "@" + body.server;
  const { data: account, error: lookupError } = await supabase
    .from("selene_trading_accounts")
    .select("id,status,initial_balance,daily_loss_limit_pct,max_loss_limit_pct,profit_target_pct")
    .eq("provider", "mt5")
    .eq("provider_account_ref", accountRef)
    .maybeSingle();

  if (lookupError) return Response.json({ error: "Account lookup failed" }, { status: 500, headers: cors });
  if (!account) return Response.json({ error: "MT5 account is not mapped to a Selene account" }, { status: 404, headers: cors });
  if (account.status !== "active") return Response.json({ error: "Selene account is not active" }, { status: 409, headers: cors });

  const observedAt = new Date().toISOString();
  const floating = Number(body.floating_pnl);
  const { error: updateError } = await supabase.from("selene_trading_accounts")
    .update({ balance: body.balance, equity: body.equity, last_synced_at: observedAt })
    .eq("id", account.id);
  if (updateError) return Response.json({ error: "Account update failed" }, { status: 500, headers: cors });

  const { error: snapshotError } = await supabase.from("selene_account_snapshots").insert({
    account_id: account.id,
    observed_at: observedAt,
    balance: body.balance,
    equity: body.equity,
    floating_pnl: floating,
    source: "mt5_bridge"
  });
  if (snapshotError) return Response.json({ error: "Snapshot write failed" }, { status: 500, headers: cors });

  return Response.json({ accepted: true, account_id: account.id, observed_at: observedAt }, { headers: cors });
});
