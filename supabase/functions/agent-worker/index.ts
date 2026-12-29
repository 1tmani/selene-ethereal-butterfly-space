import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createRemoteJWKSet, jwtVerify } from "npm:jose@5.9.6";
import { XMLParser } from "npm:fast-xml-parser@4.5.3";
import { safeFeedUrl, safeRedirectUrl } from "./url-policy.ts";

const JWKS = createRemoteJWKSet(new URL("https://token.actions.githubusercontent.com/.well-known/jwks"));
const EXPECTED_REPO = "1tmani/selene-ethereal-butterfly-space";
const EXPECTED_WORKFLOW = "1tmani/selene-ethereal-butterfly-space/.github/workflows/agent-worker.yml@refs/heads/main";
const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
async function sha256(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((v) => v.toString(16).padStart(2, "0")).join("");
}
function extractEntries(xml: string) {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    textNodeName: "#text",
    cdataPropName: "__cdata",
    trimValues: true,
  });
  const parsed = parser.parse(xml);
  const raw = parsed?.rss?.channel?.item ?? parsed?.feed?.entry ?? [];
  const nodes = (Array.isArray(raw) ? raw : [raw]).slice(0, 15);
  const textValue = (value: unknown): string => {
    if (typeof value === "string" || typeof value === "number") return String(value).trim();
    if (value && typeof value === "object") {
      const row = value as Record<string, unknown>;
      return String(row["#text"] ?? row["__cdata"] ?? "").trim();
    }
    return "";
  };
  return nodes.flatMap((node: Record<string, unknown>) => {
    const title = textValue(node.title).slice(0, 500);
    const linkValue = node.link;
    const rawLink = Array.isArray(linkValue) ? linkValue[0] : linkValue;
    const linkText = rawLink && typeof rawLink === "object"
      ? String((rawLink as Record<string, unknown>)["@_href"] ?? textValue(rawLink))
      : textValue(rawLink);
    const published = textValue(node.pubDate ?? node.published ?? node.updated);
    try {
      const link = new URL(linkText);
      if (link.protocol !== "https:" || !title) return [];
      return [{ title, url: link.toString(), published: published || null }];
    } catch { return []; }
  });
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ error: "POST required" }, 405);
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "GitHub Actions identity token required" }, 401);
  try {
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: "https://token.actions.githubusercontent.com",
      audience: "selene-agent-worker",
      algorithms: ["RS256"],
    });
    if (
      payload.repository !== EXPECTED_REPO ||
      payload.ref !== "refs/heads/main" ||
      payload.workflow_ref !== EXPECTED_WORKFLOW ||
      payload.sub !== "repo:" + EXPECTED_REPO + ":ref:refs/heads/main"
    ) return json({ error: "workflow identity is not authorised" }, 403);
  } catch { return json({ error: "GitHub Actions identity token is invalid or expired" }, 401); }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return json({ error: "worker database credentials are not configured" }, 503);
  const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  const { data: claimed, error: claimError } = await db.rpc("agent_claim_task", {
    p_worker_id: "github-actions-agent-worker",
    p_lease_seconds: 120,
  });
  if (claimError) return json({ error: "task claim failed", detail: claimError.message }, 503);
  const task = Array.isArray(claimed) ? claimed[0] : claimed;
  if (!task) return json({ status: "idle", processed: 0 });

  const taskId = task.id;
  const leaseToken = task.lease_token;
  if (!taskId || !leaseToken) return json({ error: "claimed task omitted lease identity" }, 500);

  try {
    if (task.task_type !== "research.rss_fetch") {
      await db.rpc("agent_fail_task", {
        p_task_id: taskId, p_lease_token: leaseToken,
        p_error: { code: "unsupported_task_type", task_type: task.task_type },
        p_retry_at: null,
      });
      return json({ status: "rejected", task_id: taskId, reason: "unsupported_task_type" }, 422);
    }

    const feedUrl = safeFeedUrl(task.payload?.feed_url);
    if (!feedUrl) {
      await db.rpc("agent_fail_task", {
        p_task_id: taskId, p_lease_token: leaseToken,
        p_error: { code: "feed_url_not_allowlisted" }, p_retry_at: null,
      });
      return json({ status: "rejected", task_id: taskId, reason: "feed_url_not_allowlisted" }, 422);
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    let xml = "";
    let resolvedUrl = feedUrl;
    try {
      let response: Response | null = null;
      for (let redirects = 0; redirects <= 3; redirects++) {
        response = await fetch(resolvedUrl, {
          headers: { "Accept": "application/rss+xml, application/atom+xml, application/xml, text/xml" },
          signal: controller.signal,
          redirect: "manual",
        });
        if (response.status >= 300 && response.status < 400) {
          const location = response.headers.get("location");
          const nextUrl = location ? safeRedirectUrl(location, resolvedUrl) : null;
          if (!nextUrl) throw new Error("feed_redirect_not_allowlisted");
          resolvedUrl = nextUrl;
          continue;
        }
        break;
      }
      if (!response || (response.status >= 300 && response.status < 400)) {
        throw new Error("feed_redirect_limit");
      }
      if (!response.ok) throw new Error("feed_http_" + response.status);
      const contentType = response.headers.get("content-type") || "";
      if (!/(xml|rss|atom)/i.test(contentType)) throw new Error("unexpected_feed_content_type");
      const contentLength = Number(response.headers.get("content-length") || 0);
      if (contentLength > 1_000_000) throw new Error("feed_too_large");
      xml = await response.text();
    } finally { clearTimeout(timeout); }
    if (xml.length > 1_000_000) throw new Error("feed_too_large");

    const entries = extractEntries(xml);
    const feedHash = await sha256(xml);
    const saved: string[] = [];
    for (const entry of entries) {
      const digest = await sha256(entry.url + "\n" + entry.title + "\n" + (entry.published || ""));
      const { data: evidenceId, error } = await db.rpc("agent_record_evidence", {
        p_task_id: taskId,
        p_lease_token: leaseToken,
        p_source_url: entry.url,
        p_source_title: entry.title,
        p_source_published_at: entry.published && !Number.isNaN(Date.parse(entry.published)) ? new Date(entry.published).toISOString() : null,
        p_content_sha256: digest,
        p_claim: entry.title + (entry.published ? " | Published: " + entry.published : ""),
        p_confidence: null,
      });
      if (error) throw new Error("evidence_write_failed");
      saved.push(String(evidenceId));
    }

    const checkpoint = {
      feed_url: feedUrl.toString(), resolved_url: resolvedUrl.toString(), feed_sha256: feedHash,
      entries_seen: entries.length, evidence_ids: saved, fetched_at: new Date().toISOString(),
    };
    const { error: checkpointError } = await db.rpc("agent_save_checkpoint", {
      p_task_id: taskId, p_lease_token: leaseToken,
      p_workflow_version: "rss-fetch-v1", p_step_index: 1,
      p_checkpoint: checkpoint, p_input_sha256: null, p_output_sha256: feedHash,
    });
    if (checkpointError) throw new Error("checkpoint_write_failed");

    const { data: completed, error: finishError } = await db.rpc("agent_finish_task", {
      p_task_id: taskId, p_lease_token: leaseToken,
      p_result: { status: "source_fetched", feed_url: feedUrl.toString(), resolved_url: resolvedUrl.toString(), feed_sha256: feedHash, entries_seen: entries.length, evidence_ids: saved },
    });
    if (finishError || completed !== true) throw new Error("task_completion_failed");
    return json({ status: "completed", task_id: taskId, entries_seen: entries.length, evidence_saved: saved.length });
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown_worker_error";
    await db.rpc("agent_fail_task", {
      p_task_id: taskId, p_lease_token: leaseToken,
      p_error: { code: "worker_execution_error", message: message.slice(0, 240) },
      p_retry_at: new Date(Date.now() + 5 * 60_000).toISOString(),
    });
    return json({ status: "retry_scheduled", task_id: taskId, reason: message }, 503);
  }
});
