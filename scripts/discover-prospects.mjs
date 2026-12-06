// Free-first, signal-filtered prospect discovery.
// RSS is primary. Firecrawl is optional fallback. Supabase is optional primary storage;
// GitHub JSON files are the durable fallback when the Supabase secret is unavailable.
// This worker never sends outreach.

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";

const FIRECRAWL = "https://api.firecrawl.dev/v1/search";
const SUPABASE = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const FIRECRAWL_KEY = process.env.FIRECRAWL_API_KEY;
const INGEST_URL = process.env.SELENE_INGEST_URL;
const ANON_KEY = process.env.SELENE_SUPABASE_ANON_KEY;
const OIDC_URL = process.env.ACTIONS_ID_TOKEN_REQUEST_URL;
const OIDC_REQUEST_TOKEN = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
let oidcTokenPromise = null;

async function getGitHubOidcToken() {
  if (!OIDC_URL || !OIDC_REQUEST_TOKEN) throw new Error("GitHub Actions OIDC is unavailable.");
  if (!oidcTokenPromise) {
    oidcTokenPromise = (async () => {
      const endpoint = new URL(OIDC_URL);
      endpoint.searchParams.set("audience", "selene-prospect-ingest");
      const response = await fetch(endpoint, {
        headers: { Authorization: "bearer " + OIDC_REQUEST_TOKEN },
      });
      if (!response.ok) throw new Error("GitHub OIDC token request returned " + response.status);
      const data = await response.json();
      if (!data.value) throw new Error("GitHub OIDC response contained no token.");
      return data.value;
    })();
  }
  return oidcTokenPromise;
}

const LEADS_PATH = "data/prospect-inbox.json";
const RAW_PATH = "data/raw-source-signals.json";
const MAX_AGE_DAYS = 180;

const searches = [
  { query: 'prop trading firm MT5 platform launch expansion partnership hiring 2026', category: "prop_firm" },
  { query: 'forex broker MT5 CRM risk management technology hiring partnership 2026', category: "broker" },
  { query: 'prop firm broker technology API risk platform operations expansion 2026', category: "prop_software_buyer" },
  { query: 'India D2C ecommerce brand revenue funding expansion website 2026', category: "ecommerce_brand" },
  { query: 'India Shopify D2C brand hiring ecommerce growth marketing 2026', category: "ecommerce_brand" },
  { query: 'India consumer brand launches online store expands ecommerce 2026', category: "ecommerce_brand" },
];

function clean(value, max = 3000) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

function decodeXml(value) {
  let decoded = String(value ?? "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
  decoded = decoded.replace(/<[^>]+>/g, " ");
  return clean(decoded, 3000);
}

function xmlValue(block, tag) {
  const expression = new RegExp("<" + tag + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + tag + ">", "i");
  const match = block.match(expression);
  return match ? decodeXml(match[1]) : "";
}

function xmlAttribute(block, tag, attribute) {
  const expression = new RegExp("<" + tag + "\\b([^>]*)>", "i");
  const match = block.match(expression);
  if (!match) return "";
  const attr = new RegExp(attribute + "\\s*=\\s*(['\"])(.*?)\\1", "i").exec(match[1]);
  return attr ? attr[1] : "";
}

function normalizeSourceUrl(raw) {
  try {
    const url = new URL(raw);
    if (url.hostname.includes("bing.com")) {
      const original = url.searchParams.get("url");
      if (original && /^https?:\/\//i.test(original)) return original;
      return "";
    }
    if (url.hostname.includes("news.google.com")) return raw;
    return raw;
  } catch {
    return "";
  }
}

function parseRss(xml) {
  const blocks = [...String(xml).matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].map(match => match[1]);
  return blocks.map(block => {
    const rawUrl = xmlValue(block, "link");
    const sourceUrl = normalizeSourceUrl(rawUrl);
    const publisher = xmlValue(block, "source");
    const publisherUrl = xmlAttribute(block, "source", "url");
    return {
      title: xmlValue(block, "title"),
      url: sourceUrl || rawUrl,
      directSource: Boolean(sourceUrl && !sourceUrl.includes("news.google.com")),
      description: xmlValue(block, "description"),
      publishedDate: xmlValue(block, "pubDate"),
      publisher,
      publisherUrl,
    };
  }).filter(item => item.title && item.url);
}

async function fetchRss(url) {
  const response = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 SelenePublicResearch/1.1" } });
  if (!response.ok) throw new Error("RSS source returned " + response.status);
  return parseRss(await response.text());
}

async function freeRssSearch(query) {
  const bingUrl = "https://www.bing.com/news/search?q=" + encodeURIComponent(query) + "&format=rss&setlang=en-IN";
  const googleUrl = "https://news.google.com/rss/search?q=" + encodeURIComponent(query) + "&hl=en-IN&gl=IN&ceid=IN:en";
  let bing = [];
  try { bing = await fetchRss(bingUrl); }
  catch (error) { console.log("Bing RSS unavailable: " + String(error)); }
  if (bing.filter(item => item.directSource).length >= 2) return bing.slice(0, 12);

  let google = [];
  try { google = await fetchRss(googleUrl); }
  catch (error) { console.log("Google News RSS unavailable: " + String(error)); }
  const merged = [...bing, ...google];
  const unique = new Set();
  return merged.filter(item => {
    if (unique.has(item.url)) return false;
    unique.add(item.url);
    return true;
  }).slice(0, 12);
}

async function search(query) {
  const freeResults = await freeRssSearch(query);
  if (freeResults.filter(item => item.directSource).length >= 2 || !FIRECRAWL_KEY) {
    console.log("Discovery route: free RSS; " + freeResults.length + " raw signals, " + freeResults.filter(item => item.directSource).length + " direct publisher URLs.");
    return freeResults;
  }
  try {
    const response = await fetch(FIRECRAWL, {
      method: "POST",
      headers: { Authorization: "Bearer " + FIRECRAWL_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ query, limit: 6, tbs: "qdr:y" }),
    });
    if (!response.ok) throw new Error("Firecrawl returned " + response.status);
    const json = await response.json();
    const rows = Array.isArray(json.data) ? json.data : [];
    if (rows.length) {
      console.log("Discovery route: Firecrawl fallback (" + rows.length + " results).");
      return rows.map(row => ({
        title: clean(row.title, 240),
        url: clean(row.url, 1000),
        directSource: true,
        description: clean(row.description || row.snippet, 1600),
        publishedDate: row.publishedDate || row.date || null,
        publisher: "",
        publisherUrl: "",
      }));
    }
  } catch (error) {
    console.log("Firecrawl fallback unavailable; retaining RSS: " + String(error));
  }
  return freeResults;
}

function parsedDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function isRecent(value) {
  const date = parsedDate(value);
  if (!date) return false;
  const age = (Date.now() - date.getTime()) / 86400000;
  return age >= -2 && age <= MAX_AGE_DAYS;
}

function isExcluded(title) {
  return /\b(best|top\s+\d|review|ranked|ranking|nominees|awards|guide|how to|list of|comparison|versus|vs\.)\b/i.test(title);
}

const actionWords = "(?:clocks|reports|posts|records|raises|raised|secures|secured|accelerates|accelerated|targets|targeting|expands|expanded|launches|launched|joins|joined|becomes|became|introduces|introduced|unveils|unveiled|adds|added|plans|planned|opens|opened|announces|announced|bags|acquires|acquired|enters|entered|rolls out|rolled out|appoints|appointed|hires|hiring|partners|partnered|invests|invested|crosses|hits|hit|surges|surged)";

function extractCompanyName(title) {
  let value = clean(title, 240).replace(/\s+[–—-]\s+[^–—-]+$/, "").trim();
  if (isExcluded(value)) return null;

  let match = /^(.+?)['’]s\s+New\s+API\b/i.exec(value);
  if (match) return clean(match[1], 80).replace(/['’]s$/i, "");

  const pattern = new RegExp("^(?:Prop Firm|Forex Broker|D2C Startup|D2C Brand|Indian D2C Brand)\\s+(.+?)\\s+" + actionWords + "\\b", "i");
  match = pattern.exec(value);
  let name = match ? match[1] : null;

  if (!name) {
    const general = new RegExp("^(?:.+?['’]s\\s+)?(.+?)\\s+" + actionWords + "\\b", "i");
    match = general.exec(value);
    if (match) name = match[1];
  }
  if (!name) return null;

  name = clean(name, 80).replace(/^(?:Prop Firm|Forex Broker|D2C Startup|D2C Brand)\s+/i, "").replace(/['’]s$/i, "").replace(/[,:;|]+$/, "").trim();
  if (name.length < 2 || name.length > 70 || name.split(/\s+/).length > 6) return null;
  if (/^(india|indian|top|how|why|these|list|best|fastest|new|latest|d2c|consumer|ecommerce|e-commerce|the)$/i.test(name)) return null;
  if (/\b(awards|forum|conference|event|guide|review|list|nominees)\b/i.test(name)) return null;
  return name;
}

async function loadJson(path, fallback) {
  try { return JSON.parse(await readFile(path, "utf8")); }
  catch { return fallback; }
}

const leadQueue = await loadJson(LEADS_PATH, { version: 1, updated_at: null, records: [] });
const rawQueue = await loadJson(RAW_PATH, { version: 1, updated_at: null, records: [] });
if (!Array.isArray(leadQueue.records)) leadQueue.records = [];
if (!Array.isArray(rawQueue.records)) rawQueue.records = [];

const localLeadUrls = new Set(leadQueue.records.map(row => row.source_url).filter(Boolean));
const rawUrls = new Set(rawQueue.records.map(row => row.source_url).filter(Boolean));

async function persistJson(path, data) {
  data.updated_at = new Date().toISOString();
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(data, null, 2) + "\n");
}

async function alreadyExists(companyName, category, sourceUrl) {
  if (sourceUrl && localLeadUrls.has(sourceUrl)) return true;
  if (leadQueue.records.some(row => row.company_name?.toLowerCase() === companyName.toLowerCase() && row.category === category)) return true;
  if (!SUPABASE || !SERVICE_KEY) return false;

  try {
    const url = new URL(SUPABASE + "/rest/v1/selene_prospect_pipeline");
    url.searchParams.set("company_name", "eq." + companyName);
    url.searchParams.set("category", "eq." + category);
    url.searchParams.set("select", "id");
    url.searchParams.set("limit", "1");
    const response = await fetch(url, { headers: { apikey: SERVICE_KEY, Authorization: "Bearer " + SERVICE_KEY } });
    if (!response.ok) throw new Error("Supabase dedupe returned " + response.status);
    const rows = await response.json();
    return Array.isArray(rows) && rows.length > 0;
  } catch (error) {
    console.log("Supabase dedupe unavailable; local dedupe remains active: " + String(error));
    return false;
  }
}

async function saveRecord(payload) {
  if (INGEST_URL && ANON_KEY) {
    try {
      const token = await getGitHubOidcToken();
      const response = await fetch(INGEST_URL, {
        method: "POST",
        headers: {
          apikey: ANON_KEY,
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ records: [payload] }),
      });
      if (!response.ok) throw new Error("Secure Supabase ingest returned " + response.status);
      const result = await response.json();
      if (Number(result.inserted || 0) > 0) return "supabase";
      if (Number(result.duplicates || 0) > 0) return "duplicate";
      if (Number(result.rejected || 0) > 0) throw new Error("Supabase rejected the prospect record.");
      return "duplicate";
    } catch (error) {
      console.log("GitHub OIDC to Supabase unavailable; using local GitHub inbox: " + String(error));
    }
  }

  if (SUPABASE && SERVICE_KEY) {
    try {
      const response = await fetch(SUPABASE + "/rest/v1/selene_prospect_pipeline?on_conflict=source_url", {
        method: "POST",
        headers: {
          apikey: SERVICE_KEY,
          Authorization: "Bearer " + SERVICE_KEY,
          "Content-Type": "application/json",
          Prefer: "resolution=ignore-duplicates,return=minimal",
        },
        body: JSON.stringify(payload),
      });
      if (response.ok) return "supabase";
      console.log("Direct Supabase insert unavailable (" + response.status + "); saving to GitHub inbox.");
    } catch (error) {
      console.log("Direct Supabase insert unavailable; saving to GitHub inbox: " + String(error));
    }
  }

  if (!localLeadUrls.has(payload.source_url)) {
    leadQueue.records.push(payload);
    localLeadUrls.add(payload.source_url);
    await persistJson(LEADS_PATH, leadQueue);
  }
  return "github";
}

let rawSaved = 0;
let savedSupabase = 0;
let savedGitHub = 0;
let skipped = 0;
const seenThisRun = new Set();

for (const item of searches) {
  const results = await search(item.query);
  for (const result of results) {
    const sourceUrl = clean(result.url, 1000);
    const title = clean(result.title, 240);
    const description = clean(result.description, 1600);
    if (!sourceUrl || !title || seenThisRun.has(sourceUrl)) continue;
    seenThisRun.add(sourceUrl);

    const published = parsedDate(result.publishedDate || result.pubDate);
    const companyName = extractCompanyName(title);
    const rawSignal = {
      category: item.category,
      company_candidate: companyName,
      title,
      publisher: clean(result.publisher, 100),
      publisher_url: clean(result.publisherUrl, 500),
      source_url: sourceUrl,
      direct_source: Boolean(result.directSource),
      source_published_at: published ? published.toISOString() : null,
      description,
      signal_quality: companyName && result.directSource && isRecent(result.publishedDate || result.pubDate) ? "candidate" : "raw_unverified",
    };

    if (!rawUrls.has(sourceUrl)) {
      rawQueue.records.push(rawSignal);
      rawUrls.add(sourceUrl);
      rawSaved++;
    }

    // Only promote a named company from a recent direct publisher source.
    if (!companyName || !result.directSource || !isRecent(result.publishedDate || result.pubDate) || isExcluded(title)) {
      skipped++;
      continue;
    }

    if (await alreadyExists(companyName, item.category, sourceUrl)) {
      skipped++;
      continue;
    }

    const payload = {
      company_name: companyName,
      category: item.category,
      website: null,
      source_url: sourceUrl,
      source_published_at: published ? published.toISOString() : null,
      public_signal: title + (description ? " — " + description : ""),
      public_contact_route: null,
      fit_score: 35,
      outreach_draft: null,
      status: "researched",
      notes: "Automated public signal only. Official company identity/domain, current buying need and suitable business contact must be independently verified before qualification or outreach. Publisher: " + clean(result.publisher, 100) + ". No outreach sent.",
    };
    const saved = await saveRecord(payload);
    if (saved === "supabase") savedSupabase++;
    else if (saved === "duplicate") skipped++;
    else savedGitHub++;
  }
}

// Keep the raw research archive bounded while preserving the newest evidence.
rawQueue.records = rawQueue.records.slice(-500);
await persistJson(RAW_PATH, rawQueue);
await persistJson(LEADS_PATH, leadQueue);

console.log("Free-first research completed. Raw signals archived: " + rawSaved + "; candidate records in Supabase: " + savedSupabase + "; candidate records in GitHub inbox: " + savedGitHub + "; unpromoted/duplicate signals: " + skipped + ". No outreach was sent.");
