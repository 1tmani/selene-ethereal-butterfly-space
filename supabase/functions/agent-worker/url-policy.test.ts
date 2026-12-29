import { safeFeedUrl, safeRedirectUrl } from "./url-policy.ts";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

Deno.test("allows only HTTPS Google and Bing RSS endpoints", () => {
  assert(safeFeedUrl("https://news.google.com/rss") !== null, "Google RSS root should be allowed");
  assert(safeFeedUrl("https://news.google.com/rss/search?q=markets") !== null, "Google RSS search should be allowed");
  assert(safeFeedUrl("https://www.bing.com/news/search?q=markets&format=rss") !== null, "Bing News search should be allowed");
  assert(safeFeedUrl("http://news.google.com/rss") === null, "HTTP should be rejected");
  assert(safeFeedUrl("https://news.google.com.evil.example/rss") === null, "lookalike host should be rejected");
  assert(safeFeedUrl("https://example.com/rss") === null, "unlisted host should be rejected");
  assert(safeFeedUrl("https://news.google.com/maps") === null, "non-RSS path should be rejected");
  assert(safeFeedUrl("https://user:pass@news.google.com/rss") === null, "credential-bearing URL should be rejected");
  assert(safeFeedUrl("https://news.google.com:8443/rss") === null, "non-standard port should be rejected");
});

Deno.test("redirect targets must remain on an allowlisted RSS host and path", () => {
  const base = new URL("https://news.google.com/rss/search?q=markets");
  assert(safeRedirectUrl("/rss/search?q=gold", base)?.hostname === "news.google.com", "relative safe redirect should be allowed");
  assert(safeRedirectUrl("https://www.bing.com/news/search?q=gold", base)?.hostname === "www.bing.com", "allowlisted provider redirect should be allowed");
  assert(safeRedirectUrl("https://127.0.0.1/admin", base) === null, "private-address redirect should be rejected");
  assert(safeRedirectUrl("https://example.com/feed", base) === null, "external redirect should be rejected");
});
