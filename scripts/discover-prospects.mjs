// Free-first daily public-signal discovery.
// Firecrawl is an optional fallback. If it is unavailable, research continues through public RSS.
// Supabase is the primary database; a committed local inbox preserves work if Supabase is unavailable.
// This worker only researches and stores evidence. It never sends outreach.

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";

const FIRECRAWL = "https://api.firecrawl.dev/v1/search";
const SUPABASE = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const FIRECRAWL_KEY = process.env.FIRECRAWL_API_KEY;
const LOCAL_PATH = "data/prospect-inbox.json";

const searches = [
  { query: '"prop firm" MT5 risk management software operations platform partnership 2026', category: "prop_software_buyer" },
  { query: '"prop trading firm" MT5 funded trader challenge expansion 2026', category: "prop_firm" },
  { query: 'forex broker MT5 manager API prop firm CRM operations partnership 2026', category: "broker" },
  { query: 'India D2C brand revenue growth funding expansion ecommerce 2026', category: "ecommerce_brand" },
  { query: 'Indian Shopify D2C brands hiring ecommerce growth CRO website 2026', category: "ecommerce_brand" },
  { query: 'India consumer brand new stores omnichannel ecommerce website launch 2026', category: "ecommerce_brand" },
];

function clean(value, max = 2000) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

function decodeXml(value) {
  return clean(String(value ?? "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))), 3000);
}

function xmlValue(block, tag) {
  const expression = new RegExp("<" + tag + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + tag + ">", "i");
  const match = block.match(expression);
  return match ? decodeXml(match[1]) : "";
}

function parseRss(xml) {
  const blocks = [...String(xml).matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].map(match => match[1]);
  return blocks.map(block => ({
    title: xmlValue(block, "title"),
    url: xmlValue(block, "link"),
    description: xmlValue(block, "description"),
    publishedDate: xmlValue(block, "pubDate"),
  })).filter(item => item.title && item.url);
}

async function freeRssSearch(query) {
  const urls = [
    "https://news.google.com/rss/search?q=" + encodeURIComponent(query) + "&hl=en-IN&gl=IN&ceid=IN:en",
    "https://www.bing.com/news/search?q=" + encodeURIComponent(query) + "&format=rss&setlang=en-IN",
  ];
  const attempts = await Promise.allSettled(urls.map(async url => {
    const response = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 SelenePublicResearch/1.0" } });
    if (!response.ok) throw new Error("RSS source returned " + response.status);
    return parseRss(await response.text());
  }));
  const combined = [];
  const unique = new Set();
  for (const attempt of attempts) {
    if (attempt.status !== "fulfilled") {
      console.log("Free RSS source unavailable: " + String(attempt.reason));
      continue;
    }
    for (const item of attempt.value) {
      if (!unique.has(item.url)) {
        unique.add(item.url);
        combined.push(item);
      }
    }
  }
  return combined.slice(0, 12);
}

async function search(query) {
  const freeResults = await freeRssSearch(query);
  if (freeResults.length >= 2 || !FIRECRAWL_KEY) {
    console.log("Discovery route: public RSS (" + freeResults.length + " results).");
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
    const results = Array.isArray(json.data) ? json.data : [];
    if (results.length) {
      console.log("Discovery route: Firecrawl fallback (" + results.length + " results).");
      return results;
    }
  } catch (error) {
    console.log("Firecrawl fallback unavailable; retaining RSS results: " + String(error));
  }
  return freeResults;
}

function publishedAt(value) {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

function extractEcommerceBrand(title) {
  const value = clean(title, 240);
  const match = value.match(/^(.+?)(?:['’]s)?\s+(?:revenue|sales|raises|raised|crosses|expands|expanded|opens|opened|launches|launched|acquires|acquired|targets|targeting|reports|reported|grows|grew|growth|plans|planned|adds|added|hits|doubles|doubled|surges|surged|secures|secured|closes|closed|reaches|reached|nears|unveils|unveiled|rolls|rolled|eyes|enters|entered|raises|bags)\b/i);
  if (!match) return null;
  const name = match[1].replace(/['’]s$/i, "").replace(/[,:;|–—-]+$/, "").trim();
  if (name.length < 2 || name.length > 80 || name.split(/\s+/).length > 6) return null;
  if (/^(india|indian|top|how|why|these|list|best|fastest|new|latest|d2c|consumer|ecommerce|e-commerce)\b/i.test(name)) return null;
  return name;
}

async function loadLocalQueue() {
  try {
    const parsed = JSON.parse(await readFile(LOCAL_PATH, "utf8"));
    return Array.isArray(parsed.records) ? parsed : { version: 1, updated_at: null, records: [] };
  } catch {
    return { version: 1, updated_at: null, records: [] };
  }
}

const localQueue = await loadLocalQueue();
const localKeys = new Set(localQueue.records.map(row => row.source_url).filter(Boolean));

async function alreadyExists(companyName, category, sourceUrl) {
  if (sourceUrl && localKeys.has(sourceUrl)) return true;
  if (localQueue.records.some(row => row.company_name?.toLowerCase() === companyName.toLowerCase() && row.category === category)) return true;
  if (!SUPABASE || !SERVICE_KEY) return false;

  try {
    const url = new URL(SUPABASE + "/rest/v1/selene_prospect_pipeline");
    url.searchParams.set("company_name", "eq." + companyName);
    url.searchParams.set("category", "eq." + category);
    url.searchParams.set("select", "id");
    url.searchParams.set("limit", "1");
    const response = await fetch(url, {
      headers: { apikey: SERVICE_KEY, Authorization: "Bearer " + SERVICE_KEY },
    });
    if (!response.ok) throw new Error("Supabase dedupe returned " + response.status);
    const rows = await response.json();
    return Array.isArray(rows) && rows.length > 0;
  } catch (error) {
    console.log("Supabase dedupe unavailable; local dedupe remains active: " + String(error));
    return false;
  }
}

async function persistLocal(payload) {
  if (payload.source_url && localKeys.has(payload.source_url)) return;
  localQueue.records.push(payload);
  if (payload.source_url) localKeys.add(payload.source_url);
  localQueue.updated_at = new Date().toISOString();
  await mkdir(dirname(LOCAL_PATH), { recursive: true });
  await writeFile(LOCAL_PATH, JSON.stringify(localQueue, null, 2) + "\n");
}

async function saveRecord(payload) {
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
      console.log("Supabase insert unavailable (" + response.status + "); saving locally.");
    } catch (error) {
      console.log("Supabase insert unavailable; saving locally: " + String(error));
    }
  }
  await persistLocal(payload);
  return "local";
}

let savedSupabase = 0;
let savedLocal = 0;
let skippedDuplicates = 0;
const seenThisRun = new Set();

for (const item of searches) {
  const results = await search(item.query);
  let addedForQuery = 0;

  for (const result of results) {
    const sourceUrl = clean(result.url, 1000);
    const title = clean(result.title, 240);
    const description = clean(result.description || result.snippet, 1200);
    if (!sourceUrl || !title || !description || seenThisRun.has(sourceUrl)) continue;
    seenThisRun.add(sourceUrl);

    let companyName = title;
    let fitScore = 35;
    if (item.category === "ecommerce_brand") {
      companyName = extractEcommerceBrand(title);
      fitScore = 32;
      if (!companyName) continue;
    }
    if (await alreadyExists(companyName, item.category, sourceUrl)) {
      skippedDuplicates++;
      continue;
    }

    const payload = {
      company_name: companyName,
      category: item.category,
      website: null,
      source_url: sourceUrl,
      source_published_at: publishedAt(result.publishedDate || result.pubDate),
      public_signal: title + ": " + description,
      public_contact_route: null,
      fit_score: fitScore,
      outreach_draft: null,
      status: "researched",
      notes: "Free-first public discovery. Source identity, publication date, official company domain and suitable business contact route must be verified before outreach. No message sent; no conversion problem is asserted.",
    };

    const destination = await saveRecord(payload);
    if (destination === "supabase") savedSupabase++;
    else savedLocal++;
    addedForQuery++;

    // Keep a small, reviewable batch per search instead of flooding the database with weak candidates.
    if (addedForQuery >= (item.category === "ecommerce_brand" ? 3 : 4)) break;
  }
}

console.log("Public research completed. Supabase records: " + savedSupabase + "; local fallback records: " + savedLocal + "; duplicates skipped: " + skippedDuplicates + ". No outreach was sent.");
