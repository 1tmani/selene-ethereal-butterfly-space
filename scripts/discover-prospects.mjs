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

  // Known Indian D2C accounts with recent public growth signals. Search evidence is
  // stored for review; the workflow never sends outreach or claims conversion issues.
  { query: '"Wakefit" FY26 revenue growth 2026 India annual report', category: "ecommerce_brand", company_name: "Wakefit", website: "https://www.wakefit.co/", fit_score: 68 },
  { query: '"The Sleep Company" FY25 revenue growth 2026 India', category: "ecommerce_brand", company_name: "The Sleep Company", website: "https://thesleepcompany.in/", fit_score: 68 },
  { query: '"The Souled Store" FY25 revenue growth 2026 India', category: "ecommerce_brand", company_name: "The Souled Store", website: "https://www.thesouledstore.com/", fit_score: 66 },
  { query: '"Snitch" FY25 revenue growth 2026 India', category: "ecommerce_brand", company_name: "Snitch", website: "https://www.snitch.com/", fit_score: 65 },
  { query: '"Atomberg" FY25 revenue growth 2026 India expansion', category: "ecommerce_brand", company_name: "Atomberg", website: "https://atomberg.com/", fit_score: 64 },

  // Broad discovery catches new brands beyond the named-account watchlist.
  { query: 'India D2C brand revenue growth expansion ecommerce 2026', category: "ecommerce_brand" },
  { query: 'Indian consumer brand FY26 revenue growth online store expansion 2026', category: "ecommerce_brand" },
  { query: 'D2C ecommerce brand India new stores funding growth 2026', category: "ecommerce_brand" },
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

async function alreadyExists(companyName, category) {
  const url = new URL(`${SUPABASE}/rest/v1/selene_prospect_pipeline`);
  url.searchParams.set("company_name", `eq.${companyName}`);
  url.searchParams.set("category", `eq.${category}`);
  url.searchParams.set("select", "id");
  url.searchParams.set("limit", "1");
  const response = await fetch(url, {
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` },
  });
  if (!response.ok) throw new Error(`Supabase dedupe check failed: ${response.status} ${await response.text()}`);
  const rows = await response.json();
  return Array.isArray(rows) && rows.length > 0;
}

function extractEcommerceBrand(title) {
  const value = clean(title, 240);
  const match = value.match(/^(.+?)(?:['’]s)?\\s+(?:revenue|sales|raises|raised|crosses|expands|expanded|opens|opened|launches|launched|acquires|acquired|targets|targeting|reports|reported|grows|grew|growth|plans|planned|adds|added|hits|doubles|doubled|surges|surged|secures|secured|closes|closed|reaches|reached|nears|unveils|unveiled|rolls|rolled|eyes|enters|entered)\\b/i);
  if (!match) return null;
  const name = match[1].replace(/['’]s$/i, "").replace(/[,:;|–—-]+$/, "").trim();
  if (name.length < 2 || name.length > 80 || name.split(/\\s+/).length > 6) return null;
  if (/^(india|indian|top|how|why|these|list|best|fastest|new|latest|d2c|consumer|ecommerce|e-commerce)\\b/i.test(name)) return null;
  return name;
}

const seen = new Set();
let saved = 0;
for (const item of searches) {
  const results = await search(item.query);

  // For named ecommerce accounts, keep the real company name and official domain.
  // Only save a source when the result text actually mentions the named brand.
  if (item.company_name) {
    const brand = item.company_name.toLowerCase();
    const result = results.find((r) => {
      const text = `${r.title || ""} ${r.description || r.snippet || ""}`.toLowerCase();
      return text.includes(brand) && r.url && (r.description || r.snippet);
    });
    if (!result || seen.has(result.url)) continue;
    if (await alreadyExists(item.company_name, item.category)) continue;

    const sourceUrl = clean(result.url, 1000);
    const title = clean(result.title, 240);
    const description = clean(result.description || result.snippet, 1200);
    if (!sourceUrl || !title || !description) continue;
    seen.add(sourceUrl);

    const payload = {
      company_name: item.company_name,
      category: item.category,
      website: item.website,
      source_url: sourceUrl,
      public_signal: `${title}: ${description}`,
      public_contact_route: null,
      fit_score: item.fit_score || 55,
      outreach_draft: null,
      status: "researched",
      notes: "Automated named-account discovery. Verify the source date, exact company signal and official business contact route before outreach. No message sent; no conversion problem is asserted.",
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
    continue;
  }

  if (item.category === "ecommerce_brand") {
    let addedForQuery = 0;
    for (const result of results) {
      const sourceUrl = clean(result.url, 1000);
      const title = clean(result.title, 240);
      const description = clean(result.description || result.snippet, 1200);
      if (!sourceUrl || !title || !description || seen.has(sourceUrl)) continue;
      const companyName = extractEcommerceBrand(title);
      if (!companyName || await alreadyExists(companyName, item.category)) continue;
      seen.add(sourceUrl);
      const payload = {
        company_name: companyName,
        category: item.category,
        website: null,
        source_url: sourceUrl,
        public_signal: `${title}: ${description}`,
        public_contact_route: null,
        fit_score: 32,
        outreach_draft: null,
        status: "researched",
        notes: "Auto-extracted candidate from a recent public D2C/ecommerce headline. Verify exact company identity, official domain, source date and business contact route before outreach. Research only; no message sent and no conversion problem is asserted.",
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
      addedForQuery++;
      if (addedForQuery >= 2) break;
    }
    continue;
  }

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
