# SolanaPulse build log

## 10 December 2026

- Built the app to work on the CoinGecko public API (`https://api.coingecko.com/api/v3`), with the Analyst key wired through an env var (`COINGECKO_API_KEY`) via the Netlify serverless proxy (`netlify/functions/coingecko.js`) for when it is set. No key is committed anywhere. The key already claimed for AgentLens (10 Dec 2026) can be reused in the Netlify environment; it is not stored in any file here.
- Built as a static site (plain HTML/CSS/JS, no build step) so a judge can run it from the README with one command.
- Verified live, without a key: `/global`, `/coins/markets` (solana-ecosystem, top 100), `/search/trending`, `/coins/solana`, `/coins/solana/market_chart` (7 and 30 days), `/coins/chainlink/market_chart` (chart switching). Live figures at verification: SOL $59.15, down 5.64% in 24h and down 10.80% in 7d; ecosystem market cap $79.23B excluding stablecoins; SOL share 44.3%; global market cap $1.76T, down 7.02% in 24h.
- Verified interactions in a headless browser: clicking a table row re-charts that token (Chainlink chart loaded with correct 7-day stats), the 7d/30d toggle reloads the chart, and the hover tooltip shows date and price.
- Fixed during testing: the market table overflowed its panel (volume and market-cap columns were cut off) - token names now truncate with an ellipsis and cell padding was reduced; the digest read "and -10.80% over the last 7 days" - now worded directionally ("down 10.80%"); the breakdown was dominated by an "Other" group at 47.8% - the classification map was rebuilt from the real top-100 ids, adding Wrapped assets and Tokenised assets groups, so "Other" is now 4.9%; token icons failed to load in the sandboxed browser (no egress to the CoinGecko image host), so a broken image now hides itself instead of showing a broken icon (in a normal browser the icons load).
- Screenshots in `docs/` were taken with a headless browser against a local dev proxy (`dev-proxy.py`), because the sandbox browser has no direct internet egress. In a normal browser the app calls the CoinGecko API directly.
- Deliberately distinct from AgentLens (the AI Agents track entry): no agent briefs, no watchlist, no wallet connect, no activity log. SolanaPulse is a dashboard: KPI strip, charts, market-cap breakdown bars, a data-traced daily digest, movers and trending narratives.

## Still outstanding (not part of this build)

- The demo video (shot list in `DEMO_VIDEO_SHOTLIST.md`) still needs recording. Limit: 3 minutes.
- The Superteam submission itself (track listing: Long Tail: Analytics, Data & Media with CoinGecko Data) still needs submitting before 15 Dec 2026, 23:59 UTC.
- GitHub repo still needs creating (name `solanapulse` under Da2ja3) and GitHub Pages enabling in the repo settings (Settings, then Pages, deploy from branch `main`, folder root). The live demo link in the README and submission details is a placeholder until Pages is live.
- Per the Builder Kit checklist, post about the build on X and tag @coingecko_api and @superteam.
- The three screenshots in `docs/` are PNG files. They need uploading to `docs/` in the repo through the GitHub web interface for the README images to render (the GitHub connector only accepts text files).
