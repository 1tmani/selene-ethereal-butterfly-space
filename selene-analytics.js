(() => {
  const endpoint = "https://twvizbytajcehvfeephj.supabase.co/functions/v1/selene-site-analytics";
  const publishableKey = "sb_publishable_C9a6_KaYJqTCgvnQ13ys2w_WqDCsMr4";
  const currentUrl = new URL(window.location.href);
  const path = currentUrl.pathname || "/";
  const rawUtmSource = currentUrl.searchParams.get("utm_source") || "";
  const utmSource = rawUtmSource.replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 80);
  const referrer = (() => { try { return document.referrer ? new URL(document.referrer).origin : ""; } catch { return ""; } })();

  function track(eventName, suffix = "") {
    const safePath = (path + String(suffix || "")).slice(0, 160);
    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "apikey": publishableKey },
      body: JSON.stringify({
        event_name: eventName,
        page_path: safePath,
        referrer,
        utm_source: utmSource
      }),
      keepalive: true
    }).catch(() => {});
  }

  window.SeleneAnalytics = { track };
  track("page_view");

  document.addEventListener("click", event => {
    const target = event.target instanceof Element ? event.target.closest("a.btn,button.btn,[data-track]") : null;
    if (!target) return;
    const hash = target instanceof HTMLAnchorElement ? target.hash : "";
    track("cta_click", hash || "");
  }, { passive: true });
})();