# Selene Gold Hunter — XM Demo Build

## Selected broker profile
- Broker: XM
- Platform: MetaTrader 5 desktop
- Account: demo only
- Symbol requested: XAUUSD (verify exact symbol in Market Watch)
- Server name and account number must be entered locally in MT5; never commit credentials.

## Locked safety configuration
- Planned risk per trade: $5
- Daily equity-loss lock: $40, including floating P/L
- Maximum concurrent XAUUSD positions: 1
- Hedging: disabled by refusing a new entry whenever any XAUUSD position exists
- Martingale, grid and averaging down: disabled
- Automatic trading: disabled by default

## Current implementation status
`SeleneGoldHunter_XM.mq5` is a safety/telemetry scaffold only. It checks demo-account mode, connection state, live symbol ticks, spread, daily equity loss and existing XAUUSD positions. It logs broker tick timestamps and local receipt-clock values.

**It does not yet contain the H1/M15/M5 entry strategy or an order-submission path. It cannot place trades in this version. It has not been compiled or tested in MetaEditor.**

## Next steps
1. On XM MT5 desktop, log in to the demo account and confirm the exact server and symbol name.
2. Open MetaEditor, create an Expert Advisor named `SeleneGoldHunter_XM`, and paste the source.
3. Compile and resolve any compiler feedback.
4. Attach to the exact XM gold symbol chart. Keep auto trading disabled.
5. Verify tick logs, spread readings, daily baseline and safety blocks.
6. Implement and test the strategy and risk-based volume calculation before enabling demo orders.

Never place account passwords, investor passwords, OTPs, API keys or other secrets in GitHub.
