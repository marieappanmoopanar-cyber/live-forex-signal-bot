# FX Signal Lab — Android PWA

Signal-only dashboard for regular live-market forex currency pairs. It does not connect to or place trades in Quotex.

## What changed in this build
- The chart displays the latest forming candle when Twelve Data supplies it.
- Indicators and CALL/PUT/NO TRADE decisions use completed candles only.
- The latest closed candle time and price are shown so the signal's data point is clear.
- Signal history is recorded once per newly closed candle, not on every refresh.
- The alignment score is labelled as an indicator alignment score, not a probability or win rate.
- Service-worker cache version is updated so the new app files replace the old cached shell.

## Market data
This build requests Twelve Data `/time_series` OHLC data, for example `EUR/USD`, `1min`, `timezone=UTC`. Data-plan entitlements, delays, quotas and CORS restrictions depend on the provider. Twelve Data's feed is not guaranteed to match TradingView's selected broker/exchange feed. Different providers can show different prices and candle shapes even on the same timeframe.

## Install/update
Upload `index.html`, `app.js`, `manifest.webmanifest`, `sw.js`, and `README.md` to the root of the GitHub repository `live-forex-signal-bot`, replacing the existing files. GitHub Pages should deploy from the `main` branch and `/ (root)`. Then reopen the published page and refresh it. If the old app remains installed, close it fully and reopen it after deployment.

## Use
1. Open the published HTTPS page.
2. Select EUR/USD and M1.
3. Enter your Twelve Data API key and press Connect & Analyze.
4. Compare the displayed feed timestamp and latest price with TradingView.

## Security and risk
- Never enter a broker password, session cookie or OTP.
- The API key is stored in this browser's local storage only when you save settings. Avoid saving it on shared devices.
- Direct browser requests may be blocked by CORS. If so, a secure server-side proxy is required; do not publish a private API key in public JavaScript.
- Signals are calculations, not predictions or guaranteed outcomes. The score is not verified accuracy or win probability. Test with demo/paper observation first.
- This app cannot log in to a broker or place trades.
