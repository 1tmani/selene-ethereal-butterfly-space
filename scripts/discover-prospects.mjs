// Daily public-signal discovery. Stores evidence for human review; never sends outreach.
const FIRECRAWL = "https://api.firecrawl.dev/v1/search";
const SUPABASE = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const FIRECRAWL_KEY = process.env.FIRECRAWL_API_KEY;

if (!SUPABASE || !SERVICE_KEY || !FIRECRAWL_KEY) {
  console.log("Lead discovery skipped: configure SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and FIRECRAWL_API_KEY repository secrets.");
  process.exit(0);
}

const searches = [
  { query: '"prop firm" MT5 software risk management payout automation white label', category: "prop_software_buyer" },
  { query: '"prop trading firm" trader competition challenge hiring 2026', category: "prop_firm" },
  { query: 'forex broker MT5 manager API prop firm CRM operations', category: "broker" },
];

async function search(query) {
  const response = await fetch(FIRECRAWL, {
    method: "POST",
    headers: { Authorization: `Bearer ${FIRECRAWL_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, limit: 8, tbs: "qdr:y" }),
  });
  if (!response.ok) throw new Error(`Firecrawl search failed: ${response.status} ${await response.text()}`);
  const json = await response.json();
  return Array.isArray(json.data) ? json.data : [];
}

function clean(value, max = 2000) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

const seen = new Set();
let saved = 0;
for (const item of searches) {
  const results = await search(item.query);
  for (const result of results) {
    const url = clean(result.url, 1000);
    const title = clean(result.title, 240);
    const description = clean(result.description || result.snippet, 1200);
    if (!url || !title || !description || seen.has(url)) continue;
    seen.add(url);
    const draft = `I came across "${title}" and the public update about ${description.slice(0, 360)}. We are building Selene Engine, a modular operations layer for prop firms covering trader workflows, MT5 telemetry, risk monitoring and payout operations. Is improving any of these workflows a current priority for your team? If so, I can share a short product overview. If not relevant, no further follow-up.`;
    const payload = {
      company_name: title,
      category: item.category,
      website: null,
      source_url: url,
      public_signal: description,
      public_contact_route: null,
      fit_score: 35,
      outreach_draft: draft,
      status: "researched",
      notes: "Auto-discovered public source. Verify the organisation, publication date and official contact route before outreach. Draft only; no message sent."
    };
    const response = await fetch(`${SUPABASE}/rest/v1/selene_prospect_pipeline?on_conflict=source_url`, {
      method: "POST",
      headers: {
        apikey: SERVICE_KEY,
        Authorization: `Bearer ${SERVICE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "resolution=ignore-duplicates,return=minimal",
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(`Supabase insert failed: ${response.status} ${await response.text()}`);
    saved++;
  }
}
console.log(`Public research completed. ${saved} source records submitted for deduplicated storage. No outreach was sent.`);
