# Selene Gold Hunter — Demo Configuration

This folder records the approved starting configuration for the XAUUSD demo bot.

## Locked settings

- Account type: demo only
- Nominal starting balance: $5,000
- Requested XAUUSD leverage: 1:60 (must be verified from the broker's symbol/account specification)
- Preferred and hard planned loss per trade: $5
- Daily account-equity drawdown stop: $40
- One concurrent position maximum
- No martingale, grid, or averaging down

## Entry framework

The proposed signal hierarchy is H1 directional bias, M15 market structure, and M5 entry confirmation. The bot should only consider buys after a confirmed swing-low liquidity sweep/reclaim or bullish higher-low continuation. It should only consider sells after a confirmed swing-high sweep/rejection or bearish lower-high continuation. Signals must be confirmed on closed candles; no guessing from an unfinished candle.

## Risk calculations

Position volume must be calculated from the actual XAUUSD symbol specification returned by MT5: tick size, tick value, contract size, volume step, minimum/maximum volume, and stop distance. The position is rejected if the smallest permitted volume would risk more than $5 including the configured cost buffer.

The $40 daily limit is measured from the account's equity at the start of the broker-server trading day, including floating P/L. Once the threshold is reached, the EA must stop opening new trades and attempt to close positions opened by its own magic number. It must never increase risk to recover a loss.

## Important limits

A stop-loss is not a guaranteed fill price. Slippage, gaps, spreads, commissions, swaps, terminal disconnection, broker execution rules, or a fast market can cause realized losses to exceed $5 or $40. These limits are hard software guards, not guarantees.

## Current status

**Configured, not compiled, not attached to MT5, and not trading.** This folder is the approved configuration baseline. A functioning Expert Advisor still needs to be implemented, compiled and forward-tested in a demo MT5 desktop terminal. The official MT5 Python / MQL5 desktop environment cannot run directly inside the Android MT5 app.
