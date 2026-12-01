#!/usr/bin/env python3
"""Daily evidence-first prop-firm monitor. It discovers leads; it never auto-certifies offers."""
import datetime as dt, json, os, re, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path
from html import unescape

ROOT=Path(__file__).resolve().parents[1]; DATA=ROOT/"data"; DATA.mkdir(exist_ok=True)
STATUS=DATA/"monitor-status.json"; SEEN=DATA/"seen-leads.json"
UA="SelenePropIntelligenceBot/1.0 (+https://seleneetherealbutterfly.space)"
SOURCES=[
("BrightFunded","https://brightfunded.com/"),("Audacity Capital","https://audacity.capital/"),
("FundedNext","https://fundednext.com/"),("FundingPips","https://fundingpips.com/"),
("Alpha Capital Group","https://alphacapitalgroup.uk/"),("The5ers","https://the5ers.com/"),
("FTMO","https://ftmo.com/"),("City Traders Imperium","https://citytradersimperium.com/"),
("E8 Markets","https://e8markets.com/"),("Lux Trading Firm","https://luxtradingfirm.com/"),
("Funding Squad","https://fundingsquad.com/"),("HFM","https://www.hfm.com/"),
("XM","https://www.xm.com/"),("Funded Trading Plus","https://fundedtradingplus.com/"),
("Topstep","https://www.topstep.com/")]
QUERIES=['"prop firm" "free competition" trading','"prop firm" "free trial" funded account',
'"no deposit" "prop firm" challenge','"free challenge" prop trading firm',
'prop firm trading competition registration 2026']
KEYWORDS=re.compile(r"prop.?firm|funded|trading competition|free challenge|free trial|no.?deposit",re.I)

def fetch(url,timeout=20):
    req=urllib.request.Request(url,headers={"User-Agent":UA,"Accept":"text/html,application/rss+xml,application/xml;q=0.9,*/*;q=0.8"})
    with urllib.request.urlopen(req,timeout=timeout) as r: return r.status,r.geturl(),r.headers.get("Content-Type",""),r.read(1500000)
def title_of(raw):
    s=raw.decode("utf-8","ignore"); m=re.search(r"<title[^>]*>(.*?)</title>",s,re.I|re.S)
    return unescape(re.sub(r"\s+"," ",re.sub(r"<[^>]+>"," ",m.group(1)))).strip()[:180] if m else ""
def check(name,url):
    stamp=dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
    try:
        code,final,ctype,body=fetch(url)
        return {"firm":name,"url":url,"final_url":final,"http_status":code,"reachable":200<=code<400,
                "page_title":title_of(body),"checked_at":stamp,
                "note":"Reachability only; offer terms and availability are NOT verified."}
    except Exception as e:
        return {"firm":name,"url":url,"final_url":None,"http_status":None,"reachable":False,
                "page_title":None,"checked_at":stamp,"note":"Page check failed: "+str(e)[:200]}
def discover():
    seen=set(json.loads(SEEN.read_text()) if SEEN.exists() else []); all_items=[]; new=[]
    for q in QUERIES:
        rss="https://www.bing.com/news/search?"+urllib.parse.urlencode({"q":q,"format":"rss"})
        try:
            _,_,_,body=fetch(rss); root=ET.fromstring(body)
            for item in root.findall(".//item"):
                title=(item.findtext("title") or "").strip(); link=(item.findtext("link") or "").strip()
                guid=(item.findtext("guid") or link or title).strip()
                desc=unescape(re.sub(r"\s+"," ",re.sub(r"<[^>]+>"," ",item.findtext("description") or ""))).strip()
                if not title or not link or not KEYWORDS.search(title+" "+desc): continue
                obj={"title":title[:240],"url":link,"published":(item.findtext("pubDate") or "").strip(),
                     "summary":desc[:400],"discovery_query":q,
                     "verification":"UNVERIFIED LEAD — check the firm's official terms"}
                all_items.append(obj)
                if guid not in seen: new.append(obj); seen.add(guid)
        except Exception as e:
            all_items.append({"title":"Discovery feed unavailable","url":rss,"summary":str(e)[:180],"verification":"Feed error"})
    SEEN.write_text(json.dumps(list(seen)[-3000:],indent=2))
    unique={x.get("url",x["title"]):x for x in all_items}
    fresh={x["url"]:x for x in new}
    return list(unique.values())[:40],list(fresh.values())[:20]
def main():
    now=dt.datetime.now(dt.timezone.utc); checks=[check(n,u) for n,u in SOURCES]; leads,new=discover()
    status={"product":"Selene Prop Intelligence","checked_at":now.isoformat(timespec="seconds"),
      "timezone_display":"Asia/Kolkata","source_checks":checks,"discovery_leads":leads,
      "new_leads_this_run":new,"disclaimer":"Reachable does not mean an offer is open, free, India-eligible or payout-bearing. Every lead requires official-terms verification. No offer terms are changed automatically."}
    STATUS.write_text(json.dumps(status,indent=2,ensure_ascii=False)+"\n")
    reachable=sum(1 for x in checks if x["reachable"])
    lines=["# Selene Prop Intelligence daily monitor","",f"Checked: {now.isoformat(timespec='minutes')} UTC", "",
      f"- Official firm homepages reachable: **{reachable}/{len(checks)}** (reachability only)",
      f"- New discovery leads: **{len(new)}** (unverified; review required)","","## Official source checks"]
    lines += [f"- [{'OK' if x['reachable'] else 'CHECK'}] [{x['firm']}]({x['url']}) — HTTP {x['http_status'] or 'unavailable'}" for x in checks]
    lines += ["","## New unverified leads"] + ([f"- [{x['title']}]({x['url']}) — {x['published']} — UNVERIFIED" for x in new] or ["- None."])
    lines += ["","No registrations, purchases, deposits, trading, or automatic changes to published offer rules are performed."]
    report=ROOT/"monitor-report.md"; report.write_text("\n".join(lines)+"\n")
    if os.getenv("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"],"a") as f:f.write(f"new_leads={len(new)}\n")
    if os.getenv("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"],"a") as f:f.write("\n".join(lines)+"\n")
    print(json.dumps({"checked":len(checks),"reachable":reachable,"new_leads":len(new)}))
if __name__=="__main__": main()
