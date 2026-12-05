#!/usr/bin/env python3
"""Selene Ops Sentinel: daily, no-cost production health and conversion-path checks."""
from __future__ import annotations
import datetime as dt, json, re, urllib.error, urllib.request
from pathlib import Path
from html.parser import HTMLParser

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://www.seleneetherealbutterfly.space"
PAGES = ["/", "/xauusd-mt5-prop-firm-checklist.html", "/static-vs-trailing-drawdown-prop-firm.html", "/business.html", "/software.html"]
ASSETS = ["/selene-experience.css", "/selene-guide.js", "/selene-analytics.js"]
PUBLIC_ENDPOINTS = ["https://twvizbytajcehvfeephj.supabase.co/functions/v1/selene-site-guide", "https://twvizbytajcehvfeephj.supabase.co/functions/v1/selene-site-analytics"]
UA = "SeleneOpsSentinel/1.0 (+https://www.seleneetherealbutterfly.space)"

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

def main():
    now=dt.datetime.now(dt.timezone.utc)
    checks=[]; internal=set(); issues=[]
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
            if 'id="selene-guide"' not in html: issues.append(f"{path}: missing Selene Guide widget")
            if 'selene-analytics.js' not in html: issues.append(f"{path}: missing first-party analytics client")
            if path=="/" and "PREVIEW ONLY" not in html: issues.append("Homepage: reward preview disclosure missing")
            if path=="/business.html" and "Landing Page Launch Pack" not in html: issues.append("Business Studio: landing-page offer missing")
            if not title: issues.append(f"{path}: missing title")
            if len(p.description)<70: issues.append(f"{path}: meta description is missing or too short")
            if not p.viewport: issues.append(f"{path}: missing mobile viewport")
            if p.h1<1: issues.append(f"{path}: missing H1")
            if p.h1>1: issues.append(f"{path}: multiple H1 headings ({p.h1}); use one primary page heading")
            if p.duplicate_ids: issues.append(f"{path}: duplicate IDs {p.duplicate_ids[:5]}")
            for href in p.links:
                if href.startswith("/") and not href.startswith("//"):
                    internal.add(href.split("#")[0].split("?")[0] or "/")
        checks.append(row)
    link_checks=[]
    for path in sorted(internal):
        if path in PAGES: continue
        code, final, _, err=fetch(BASE+path)
        item={"path":path,"http_status":code,"error":err}
        link_checks.append(item)
        if err: issues.append(f"Internal link {path}: unreachable ({err})")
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
    result={"product":"Selene Ops Sentinel","checked_at":now.isoformat(timespec="seconds"),
            "base_url":BASE,"pages":checks,"internal_links":link_checks,"assets":asset_checks,"public_endpoints":endpoint_checks,
            "sitemap_ok":sitemap_ok,"issues":issues,
            "health":"needs_attention" if issues else "healthy",
            "note":"Automated HTTP and HTML checks only. This does not measure visitors, conversions, rankings, or revenue."}
    (ROOT/"data").mkdir(exist_ok=True)
    (ROOT/"data/ops-status.json").write_text(json.dumps(result,indent=2)+"\n")
    lines=["# Selene Ops Sentinel","",f"Checked: {now.isoformat(timespec='minutes')} UTC",
           f"\n**Health:** {result['health']}","",
           "## Production pages"]
    for x in checks:
        lines.append(f"- [{x['http_status'] or 'ERROR'}] {x['path']} — title: {x.get('title','not read')}; mobile viewport: {x.get('mobile_viewport',False)}")
    lines += ["","## Internal links"]
    lines += [f"- [{x['http_status'] or 'ERROR'}] {x['path']}" for x in link_checks] or ["- No additional root-relative links found."]
    lines += ["","## Client assets"]
    lines += ["- [{}] {}".format(x.get("http_status") or "ERROR", x["asset"]) for x in asset_checks]
    lines += ["","## Public Edge Function preflight"]
    lines += ["- [{}] {}".format(x.get("options_status") or "ERROR", x["endpoint"].rsplit("/",1)[-1]) for x in endpoint_checks]
    lines += ["",f"## Sitemap\n- {'Valid' if sitemap_ok else 'Missing or invalid'}"]
    lines += ["","## Issues"] + ([f"- {x}" for x in issues] if issues else ["- None detected."])
    lines += ["","This report measures technical reachability and basic page structure only. It does not claim visitor counts, search rankings, leads, conversions or revenue."]
    (ROOT/"ops-report.md").write_text("\n".join(lines)+"\n")
    summary=Path(__import__("os").environ.get("GITHUB_STEP_SUMMARY","/dev/null"))
    summary.write_text("\n".join(lines)+"\n")
    print(json.dumps({"health":result["health"],"pages":len(checks),"internal_links":len(link_checks),"assets":len(asset_checks),"public_endpoints":len(endpoint_checks),"issues":len(issues)}))
    if issues: raise SystemExit(1)

if __name__=="__main__": main()
