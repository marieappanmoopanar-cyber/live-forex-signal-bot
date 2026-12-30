# FX Signal Lab — Android PWA

A signal-only dashboard for **regular live-market forex currency pairs**. It contains no OTC symbols and does not connect to or place trades in Quotex.

## Supported pairs
EUR/USD, GBP/USD, USD/JPY, AUD/USD, NZD/USD, USD/CAD, USD/CHF, EUR/GBP, EUR/JPY, GBP/JPY, EUR/CHF and GBP/CHF.

## Market data provider
This build uses Twelve Data's `/time_series` endpoint for forex OHLC candles:
`https://api.twelvedata.com/time_series?symbol=EUR/USD&interval=1min&outputsize=200&order=ASC&apikey=YOUR_API_KEY`

Twelve Data documents physical currency-pair symbols such as `EUR/USD`, intraday intervals including `1min`, `5min`, `15min`, `30min`, and `1h`, and the `time_series` endpoint. See:
- https://twelvedata.com/docs
- https://support.twelvedata.com/en/articles/5656039-how-to-get-historical-prices
- https://twelvedata.com/pricing

**Live-data caveat:** Real-time or delayed status, supported pairs, intraday history, request quotas and access depend on the provider's current plan and entitlement. Confirm these directly with Twelve Data. This is not a broker execution feed and may differ from your broker's prices. Forex is generally active 24 hours a day, five days a week; weekends/holidays and provider outages can result in stale or missing candles. The app uses candle timestamps and excludes the still-forming candle from signal analysis.

## Run on Android
1. Create a GitHub repository named `live-forex-signal-bot`.
2. Upload `index.html`, `app.js`, `manifest.webmanifest`, and `sw.js` to the repository root.
3. In repository Settings → Pages, deploy from the `main` branch and `/ (root)`.
4. Open the published HTTPS page in Chrome on Android.
5. Chrome menu → **Add to Home screen**.
6. Create a Twelve Data account and obtain an API key: https://twelvedata.com/
7. Paste the API key into the app and press **Connect & Analyze**.

## Indicators
EMA 9/21, RSI 14, MACD, momentum, support/resistance, candle confirmation, simple breakout check, and sideways-market filter. Output is CALL / PUT / NO TRADE with an indicator-alignment score. The score is not a win probability or verified accuracy.

## Security
- Never enter your broker password, session cookie or OTP.
- The key is stored in browser local storage only if you press Save Settings. Do not save it on a shared device.
- Direct browser requests may be blocked by CORS. If so, deploy a server-side proxy and keep the API key on the server; do not put a private key in public JavaScript.
- Signal-only: no trade execution, no account login, no order placement.
- Test with demo/paper observation first. This is educational software, not financial advice.
