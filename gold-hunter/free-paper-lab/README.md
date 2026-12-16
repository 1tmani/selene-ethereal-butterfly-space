# Selene Gold Hunter — Free Paper Lab

Open `index.html` in any modern mobile browser. It is a standalone, no-install paper-trading journal/simulator.

## What it does
- Starts with a simulated $5,000 balance.
- Rejects planned risk above $5 per trade.
- Allows only one open paper position.
- Stops new entries once daily net P/L reaches -$40.
- Records hypothetical realized P/L and displays the session log.

## What it does not do
- Does not connect to MT5, cTrader, a broker, or a market-data feed.
- Does not calculate executable XAUUSD lot sizes.
- Does not place orders or run an Expert Advisor.
- Does not guarantee that real fills would respect the paper limits.

The browser lab is for testing process and risk discipline only. The actual MQL5 EA remains uncompiled and unattached until a desktop MT5/MetaEditor environment is available.
