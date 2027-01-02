export function safeFeedUrl(raw: unknown): URL | null {
  try {
    const url = new URL(String(raw ?? ""));
    if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
    if (url.hostname === "news.google.com") {
      if (url.pathname !== "/rss" && !url.pathname.startsWith("/rss/")) return null;
      return url;
    }
    if (url.hostname === "www.bing.com") {
      if (!url.pathname.startsWith("/news/search")) return null;
      return url;
    }
    return null;
  } catch {
    return null;
  }
}

export function safeRedirectUrl(raw: string, current: URL): URL | null {
  try {
    return safeFeedUrl(new URL(raw, current).toString());
  } catch {
    return null;
  }
}
