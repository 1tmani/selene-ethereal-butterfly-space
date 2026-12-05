#!/usr/bin/env python3
"""Selene Ops Sentinel: production health, source-link and domain-routing checks."""
from __future__ import annotations
import datetime as dt, json, os, re, urllib.error, urllib.request
from pathlib import Path
from html.parser import HTMLParser

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://www.seleneetherealbutterfly.space"
APEX = "https://seleneetherealbutterfly.space"
PAGES = ["/", "/xauusd-mt5-prop-firm-checklist.html", "/static-vs-trailing-drawdown-prop-firm.html", "/business.html", "/software.html", "/network.html", "/space.html", "/insights/ai-agent-control-gap-2026.html"]
ASSETS = ["/selene-experience.css", "/selene-guide.js", "/selene-analytics.js"]
PUBLIC_ENDPOINTS = ["https://twvizbytajcehvfeephj.supabase.co/functions/v1/selene-site-guide", "https://twvizbytajcehvfeephj.supabase.co/functions/v1/selene-site-analytics"]
UA = "SeleneOpsSentinel/1.1 (+https://www.seleneetherealbutterfly.space)"

class Audit(HTMLParser):
    def __init__(self):
        super().__init__(); self.title=[]; self.in_title=False; self.description=""; self.canonical=""
        self.links=[]; self.ids=set(); self.duplicate_ids=[]; self.viewport=False; self.h1=0; self.forms=0
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=="title": self.in_title=True
        if tag=="meta" and a.get("name","").lower()=="description": self.description=a.get("content","")
        if tag=="meta" and a.get("name","").lower()=="viewport": self.viewport=True
        if tag=="link" and a.get("rel","").lower()=="canonical": self.canonical=a.get("href","")
        if tag=="a" and a.get("href"): self.links.append(a["href"])
        if a.get("id"):
            if a["id"] in self.ids: self.duplicate_ids.append(a["id"])
            self.ids.add(a["id"])
        if tag=="h1": self.h1+=1
        if tag=="form": self.forms+=1
    def handle_endtag(self, tag):
        if tag=="title": self.in_title=False
    def handle_data(self, data):
        if self.in_title: self.title.append(data.strip())

def fetch(url):
    req=urllib.request.Request(url, headers={"User-Agent":UA})
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            body=r.read(2_000_000).decode("utf-8","replace")
            return r.status, r.geturl(), body, None
    except Exception as e:
        return None, url, "", str(e)[:240]

def check_options(url):
    req=urllib.request.Request(url, method="OPTIONS", headers={
        "Origin": BASE,
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "content-type, apikey",
        "User-Agent": UA,
    })
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status, None
    except Exception as e:
        return None, str(e)[:240]

def internal_links_from(html):
    parser=Audit(); parser.feed(html)
    return {href.split("#")[0].split("?")[0] or "/" for href in parser.links
            if href.startswith("/") and not href.startswith("//")}

def main():
    now=dt.datetime.now(dt.timezone.utc)
    checks=[]; live_internal=set(); source_internal=set(); issues=[]; warnings=[]
    source_pages={}
    for path in PAGES:
        local_path=ROOT / ("index.html" if path == "/" else path.lstrip("/"))
        if local_path.exists():
            source_html=local_path.read_text(encoding="utf-8",errors="replace")
            source_pages[path]=source_html
            source_internal.update(internal_links_from(source_html))
    for path in PAGES:
        url=BASE+path; code, final, html, err=fetch(url)
        row={"path":path,"url":url,"http_status":code,"final_url":final}
        if err: row["error"]=err; issues.append(f"{path}: unreachable ({err})")
        else:
            p=Audit(); p.feed(html)
            title=" ".join(p.title).strip()
            row.update({"title":title,"description_length":len(p.description),"canonical":p.canonical,
                        "mobile_viewport":p.viewport,"h1_count":p.h1,"internal_links":0,
                        "duplicate_ids":p.duplicate_ids})
            if path in {"/", "/xauusd-mt5-prop-firm-checklist.html", "/static-vs-trailing-drawdown-prop-firm.html", "/business.html", "/software.html"} and 'id="selene-guide"' not in html: issues.append(f"{path}: missing Selene Guide widget")
            if 'selene-analytics.js' not in html: issues.append(f"{path}: missing first-party analytics client")
            if path=="/" and "PREVIEW ONLY" not in html: issues.append("Homepage: reward preview disclosure missing")
            if path=="/business.html" and "Landing Page Launch Pack" not in html: issues.append("Business Studio: landing-page offer missing")
            if not title: issues.append(f"{path}: missing title")
            if len(p.description)<70: issues.append(f"{path}: meta description is missing or too short")
            if not p.viewport: issues.append(f"{path}: missing mobile viewport")
            if p.h1<1: issues.append(f"{path}: missing H1")
            if p.duplicate_ids: issues.append(f"{path}: duplicate IDs {p.duplicate_ids[:5]}")
            for href in p.links:
                if href.startswith("/") and not href.startswith("//"):
                    clean=href.split("#")[0].split("?")[0] or "/"
                    live_internal.add(clean)
                    row["internal_links"] += 1
        checks.append(row)

    # Verify source links exist in the repository and production routes when deployed.
    source_link_checks=[]
    for path in sorted(source_internal):
        if path=="/": continue
        local=ROOT / path.lstrip("/")
        source_exists=local.exists()
        source_link_checks.append({"path":path,"source_exists":source_exists})
        if not source_exists: issues.append(f"Source internal link {path}: target file missing")

    live_link_checks=[]
    for path in sorted(live_internal):
        if path in PAGES: continue
        code, final, _, err=fetch(BASE+path)
        item={"path":path,"http_status":code,"error":err}
        live_link_checks.append(item)
        if err: issues.append(f"Production internal link {path}: unreachable ({err})")

    if source_internal and not live_internal:
        warnings.append("Repository source contains internal navigation, but production pages do not. The latest website changes are not live yet.")
    elif source_internal and len(live_internal) < len(source_internal):
        warnings.append("Production has fewer internal links than the current repository source; deployment may be behind.")

    # Check apex separately; do not silently assume it serves the same project as www.
    apex_code, apex_final, apex_html, apex_err=fetch(APEX+"/")
    apex_row={"url":APEX+"/","http_status":apex_code,"final_url":apex_final,"error":apex_err}
    if not apex_err:
        apex_parser=Audit(); apex_parser.feed(apex_html)
        apex_title=" ".join(apex_parser.title).strip()
        www_title=next((x.get("title","") for x in checks if x["path"]=="/"),"")
        apex_row["title"]=apex_title
        if apex_title and www_title and apex_title != www_title:
            warnings.append("Apex domain serves different page content from www. Domain assignment needs owner review; no DNS change was made.")
    elif apex_code:
        warnings.append("Apex domain check returned an error; verify routing separately.")

    asset_checks=[]
    for asset in ASSETS:
        code, final, _, err=fetch(BASE+asset)
        item={"asset":asset,"http_status":code,"error":err}
        asset_checks.append(item)
        if err or not code or code>=400: issues.append(f"Client asset {asset}: unreachable ({err or code})")
    endpoint_checks=[]
    for endpoint in PUBLIC_ENDPOINTS:
        code, err=check_options(endpoint)
        item={"endpoint":endpoint,"options_status":code,"error":err}
        endpoint_checks.append(item)
        if err or not code or code>=400: issues.append(f"Public function {endpoint.rsplit('/',1)[-1]}: OPTIONS failed ({err or code})")
    sitemap_code, _, sitemap, sitemap_err=fetch(BASE+"/sitemap.xml")
    sitemap_ok=bool(sitemap_code and sitemap_code<400 and "<urlset" in sitemap[:1000])
    if not sitemap_ok: issues.append("sitemap.xml missing or invalid")

    result={
      "product":"Selene Ops Sentinel","checked_at":now.isoformat(timespec="seconds"),
      "source_commit":os.environ.get("GITHUB_SHA"),
      "base_url":BASE,"apex_domain":apex_row,"pages":checks,
      "source_internal_links":source_link_checks,"live_internal_links":live_link_checks,
      "source_internal_link_count":len(source_internal),"live_internal_link_count":len(live_internal),
      "assets":asset_checks,"public_endpoints":endpoint_checks,"sitemap_ok":sitemap_ok,
      "issues":issues,"warnings":warnings,
      "health":"needs_attention" if issues or warnings else "healthy",
      "note":"Automated HTTP and source checks only. This does not measure visitors, conversions, rankings, or revenue."
    }
    (ROOT/"data").mkdir(exist_ok=True)
    (ROOT/"data/ops-status.json").write_text(json.dumps(result,indent=2)+"\n")
    lines=["# Selene Ops Sentinel","",f"Checked: {now.isoformat(timespec='minutes')} UTC",
           f"\n**Health:** {result['health']}","",
           "## Production pages"]
    for x in checks:
        lines.append(f"- [{x['http_status'] or 'ERROR'}] {x['path']} — title: {x.get('title','not read')}; mobile viewport: {x.get('mobile_viewport',False)}")
    lines += ["","## Navigation audit",
              f"- Repository source links: {len(source_internal)}",
              f"- Live production links: {len(live_internal)}"]
    lines += [f"- Source target: {'present' if x['source_exists'] else 'missing'} — {x['path']}" for x in source_link_checks]
    lines += [f"- Live route: [{x['http_status'] or 'ERROR'}] {x['path']}" for x in live_link_checks]
    lines += ["","## Domain routing",
              f"- www: {BASE}",
              f"- apex: [{apex_code or 'ERROR'}] {apex_final} — {apex_row.get('title','title unavailable')}"]
    lines += ["","## Client assets"]
    lines += ["- [{}] {}".format(x.get("http_status") or "ERROR", x["asset"]) for x in asset_checks]
    lines += ["","## Public Edge Function preflight"]
    lines += ["- [{}] {}".format(x.get("options_status") or "ERROR", x["endpoint"].rsplit("/",1)[-1]) for x in endpoint_checks]
    lines += ["",f"## Sitemap\n- {'Valid' if sitemap_ok else 'Missing or invalid'}"]
    lines += ["","## Warnings"] + ([f"- {x}" for x in warnings] if warnings else ["- None"])
    lines += ["","## Issues"] + ([f"- {x}" for x in issues] if issues else ["- None"])
    lines += ["","This report measures technical reachability and source structure only. It does not claim visitor counts, search rankings, leads, conversions or revenue."]
    (ROOT/"ops-report.md").write_text("\n".join(lines)+"\n")
    summary=Path(os.environ.get("GITHUB_STEP_SUMMARY","/dev/null"))
    summary.write_text("\n".join(lines)+"\n")
    print(json.dumps({"health":result["health"],"pages":len(checks),"source_links":len(source_internal),
                      "live_links":len(live_internal),"assets":len(asset_checks),
                      "public_endpoints":len(endpoint_checks),"warnings":len(warnings),"issues":len(issues)}))
    if issues: raise SystemExit(1)

if __name__=="__main__": main()
