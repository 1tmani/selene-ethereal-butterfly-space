# Selene Trade Intelligence — MT5

Private, tablet-friendly MT5 monitoring dashboard with a read-only Windows terminal connector.

## Safety model

- The connector reads account info, open positions and deal history only.
- It contains no `order_send`, order modification, close-position or withdrawal code.
- It connects to an MT5 desktop terminal that is already logged in. It does not need or store your broker password.
- The browser and connector use the Supabase publishable key, which is designed for public clients. Private service-role credentials are never shipped to the browser or connector.
- Database tables have RLS enabled; authenticated users can read only their own rows. Anonymous table access is revoked.
- Connector tokens are generated once, stored only as SHA-256 hashes in the database, and can be revoked.

## Dashboard

Open `index.html` through a static host (or local web server). Create an account / sign in with your email. Then choose **Generate connector token** and copy the token once.

Dashboard: `https://selene-trade-intelligence-pyo6zrque-1tmanis-projects.vercel.app` (deployment is still building; use after Vercel reports Ready).  
Supabase project: `twvizbytajcehvfeephj`  
Edge Function: `https://twvizbytajcehvfeephj.supabase.co/functions/v1/mt5-monitor`

The dashboard refreshes every 10 seconds. It displays the latest account snapshot, open positions, recent closed deals, connector freshness and risk alerts.

## Windows connector setup

This step requires Windows with the MT5 desktop terminal installed and logged in. It cannot run inside the MT5 Android app or directly on an Android tablet.

1. Download this folder to the Windows machine.
2. Open Command Prompt in the `connector` folder.
3. Create an isolated environment and install packages:

   ```powershell
   py -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```

4. Set the one-time token copied from the dashboard (do not commit it):

   ```powershell
   $env:MT5_CONNECTOR_TOKEN="paste-your-one-time-token-here"
   ```

5. Start the collector:

   ```powershell
   python mt5_readonly_connector.py
   ```

Keep the MT5 desktop terminal logged in and running. The connector sends a read-only snapshot every 15 seconds. The publishable key and endpoint are already configured in the script; optional environment variables: `MT5_POLL_SECONDS` (minimum 10), `MT5_HISTORY_HOURS` (default 24), and `MT5_MONITOR_URL`.

## Alerts in this first version

- An open position has no stop-loss.
- Margin level falls below 300%.
- Equity is more than 2% below balance.
- Dashboard marks the connector stale if no snapshot has arrived for 45 seconds.

Alert thresholds are conservative starter defaults, not prop-firm-specific limits. They should be configured to match the exact account rules before relying on them. Alerts currently appear in the dashboard; push notifications (Telegram/email) are a later integration.

## Current deployment state

The database tables and `mt5-monitor` Edge Function are deployed in the connected Supabase project. The static dashboard source and Windows collector are in this repository branch. Vercel hosting has been created and its first deployment is still building. The Windows collector must run on an MT5 desktop/hosted Windows terminal before live data can flow.

No live account is connected yet. No broker trading credentials are required or requested.
