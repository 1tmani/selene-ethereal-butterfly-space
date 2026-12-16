"""
Selene MT5 read-only connector.
Run on the same Windows machine as an already logged-in MT5 desktop terminal.
It never sends orders or modifies positions.
"""
import os
import time
import logging
from datetime import datetime, timedelta, timezone

import MetaTrader5 as mt5
import requests

API_URL = os.getenv("MT5_MONITOR_URL", "https://twvizbytajcehvfeephj.supabase.co/functions/v1/mt5-monitor")
SUPABASE_PUBLISHABLE_KEY = os.getenv("MT5_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_C9a6_KaYJqTCgvnQ13ys2w_WqDCsMr4")
TOKEN = os.getenv("MT5_CONNECTOR_TOKEN", "").strip()
POLL_SECONDS = max(10, int(os.getenv("MT5_POLL_SECONDS", "15")))
HISTORY_HOURS = max(1, int(os.getenv("MT5_HISTORY_HOURS", "24")))

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")

def iso_utc(epoch):
    return datetime.fromtimestamp(int(epoch), timezone.utc).isoformat()

def side_name(deal_type):
    if deal_type == mt5.DEAL_TYPE_BUY:
        return "BUY"
    if deal_type == mt5.DEAL_TYPE_SELL:
        return "SELL"
    return str(deal_type)

def collect():
    account = mt5.account_info()
    if account is None:
        raise RuntimeError(f"MT5 account_info failed: {mt5.last_error()}")

    positions = mt5.positions_get()
    if positions is None:
        positions = []

    now = datetime.now(timezone.utc)
    deals = mt5.history_deals_get(now - timedelta(hours=HISTORY_HOURS), now)
    if deals is None:
        deals = []

    account_data = {
        "login": str(account.login),
        "server": str(account.server),
        "currency": str(account.currency),
        "balance": float(account.balance),
        "equity": float(account.equity),
        "margin": float(account.margin),
        "free_margin": float(account.margin_free),
        "margin_level": float(account.margin_level) if account.margin_level else None,
    }

    position_data = []
    for p in positions:
        position_data.append({
            "ticket": str(p.ticket),
            "symbol": p.symbol,
            "side": "BUY" if p.type == mt5.POSITION_TYPE_BUY else "SELL",
            "volume": float(p.volume),
            "price_open": float(p.price_open),
            "price_current": float(p.price_current),
            "profit": float(p.profit),
            "sl": float(p.sl),
            "tp": float(p.tp),
            "time": iso_utc(p.time),
            "comment": str(p.comment or "")[:120],
            "magic": int(p.magic),
        })

    deal_data = []
    for d in deals:
        if d.type not in (mt5.DEAL_TYPE_BUY, mt5.DEAL_TYPE_SELL):
            continue
        deal_data.append({
            "ticket": str(d.ticket),
            "order_ticket": str(d.order),
            "symbol": d.symbol,
            "side": side_name(d.type),
            "volume": float(d.volume),
            "price": float(d.price),
            "profit": float(d.profit),
            "commission": float(d.commission),
            "swap": float(d.swap),
            "time": iso_utc(d.time),
            "comment": str(d.comment or "")[:120],
        })

    return {"account": account_data, "positions": position_data, "deals": deal_data}

def main():
    if not TOKEN:
        raise SystemExit("Set MT5_CONNECTOR_TOKEN first. Do not paste it into source code.")
    if not SUPABASE_PUBLISHABLE_KEY:
        raise SystemExit("Set MT5_SUPABASE_PUBLISHABLE_KEY.")
    if not mt5.initialize():
        raise SystemExit(f"Could not initialize MT5 terminal: {mt5.last_error()}")
    info = mt5.terminal_info()
    logging.info("Connected to MT5 terminal: %s", getattr(info, "name", "terminal"))
    try:
        while True:
            try:
                payload = collect()
                response = requests.post(
                    API_URL,
                    json={"action": "ingest", **payload},
                    headers={
                        "apikey": SUPABASE_PUBLISHABLE_KEY,
                        "x-connector-token": TOKEN,
                        "Content-Type": "application/json",
                    },
                    timeout=20,
                )
                if response.status_code >= 400:
                    logging.error("Sync rejected (%s): %s", response.status_code, response.text[:300])
                else:
                    result = response.json()
                    logging.info(
                        "Synced account %s | %s open positions | %s deals",
                        payload["account"]["login"], result.get("positions", 0), result.get("deals_received", 0)
                    )
            except Exception:
                logging.exception("Sync cycle failed")
            time.sleep(POLL_SECONDS)
    except KeyboardInterrupt:
        logging.info("Stopping connector.")
    finally:
        mt5.shutdown()

if __name__ == "__main__":
    main()
