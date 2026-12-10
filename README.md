# SolanaPulse

An analytics dashboard for the Solana ecosystem, built from live CoinGecko data.

Built for the **Superteam x CoinGecko Long Tail hackathon, Analytics, Data & Media track**, December 2026.

**Live demo:** https://da2ja3.github.io/solanapulse/ (goes live once GitHub Pages is enabled)

## What it does

- **Key figures strip.** SOL price with 24h and 7d change, total Solana ecosystem market cap, SOL's share of the ecosystem, global crypto market cap, and ecosystem 24h volume.
- **Price chart.** A 7-day or 30-day market chart for SOL or any of the top ecosystem tokens, drawn from CoinGecko market chart data. Click a token in the table or the movers lists, or pick one from the dropdown, to chart it. Hover for the price at any point, with start, now, change, high and low for the range.
- **Market-cap breakdown.** Where the ecosystem's market cap sits, by group: SOL, DeFi, wrapped assets, tokenised assets, meme coins, liquid staking, gaming and NFTs, infrastructure, and other. Stablecoins are shown apart, because CoinGecko lists their full global market cap in this category, not just the value held on Solana. The groups are SolanaPulse's own classification; the market caps are CoinGecko data.
- **Daily market digest.** A short digest written from the numbers fetched seconds earlier: SOL's move, the ecosystem total and its market-cap weighted 24h move, the biggest gainer and loser, the volume leader, the global market for context, and the most searched coin. Every figure lists the endpoint it came from, under "Where every figure came from". Nothing is invented.
- **SOL at a glance.** Market-cap rank, circulating and total supply, all-time high and distance from it, and 24h volume. CoinGecko does not publish a staking yield, so SolanaPulse does not invent one; circulating supply is shown because it is the denominator every yield and dilution figure depends on.
- **Top movers.** The five biggest gainers and five biggest losers in the ecosystem over 24 hours, stablecoins excluded.
- **Trending narratives.** The coins CoinGecko search is hot on right now, with Solana ecosystem coins flagged, plus the trending categories.
- **Ecosystem table.** The top 20 Solana ecosystem tokens by market cap, with price, 24h and 7d change, volume and market cap. Stablecoins and pegged dollars are excluded so the table shows the real market.
- **Auto-refresh.** The dashboard re-checks CoinGecko every 5 minutes, and on demand with the Refresh button.

## Screenshots

![SolanaPulse dashboard with live KPIs, chart, breakdown and digest](docs/screenshot-overview.png)

![SOL 30-day price chart](docs/screenshot-chart-30d.png)

![Daily market digest written from live data](docs/screenshot-digest.png)

## Run it locally

No build step and no API key needed. The app uses the CoinGecko public API.

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Or serve the folder with any static server, for example `npx serve`.

## Deploy

### GitHub Pages

1. Push this repo to GitHub.
2. In the repo, open Settings, then Pages.
3. Under "Build and deployment", choose "Deploy from a branch", branch `main`, folder `/ (root)`.
4. The site goes live at `https://<username>.github.io/solanapulse/`.

### Netlify

1. Import the repo into Netlify, or run `netlify deploy --prod` from this folder.
2. Optional: set the environment variable `COINGECKO_API_KEY` to your CoinGecko Analyst key. The serverless function in `netlify/functions/coingecko.js` then proxies CoinGecko calls through the Pro API with the higher Analyst limits. Without the key, the site uses the public API and works the same way.
3. Never commit a real key. Copy `.env.example` to `.env` for local use only.

## How CoinGecko API is used

CoinGecko data is the core of the product: every number on screen comes from one of these calls.

| Need | Endpoint |
| --- | --- |
| Ecosystem table, breakdown, movers, KPIs, digest | `GET /coins/markets?category=solana-ecosystem` (price, 24h/7d change, volume, market cap, rank, top 100) |
| Price chart | `GET /coins/{id}/market_chart?vs_currency=usd&days=7` or `days=30` |
| Global market context | `GET /global` (total market cap, 24h change, Bitcoin dominance) |
| Trending narratives | `GET /search/trending` (trending coins and categories) |
| SOL at a glance | `GET /coins/solana` (supply, all-time high and low, market data) |
| With an Analyst key (optional, via the Netlify proxy) | Same calls through `https://pro-api.coingecko.com/api/v3` with the `x-cg-pro-api-key` header |

The public API is enough for the demo. When the Analyst key is available, set it as `COINGECKO_API_KEY` in the Netlify environment and the proxy takes over automatically on Netlify deploys.

Two things SolanaPulse calculates itself, and says so on screen: the market-cap weighted 24h move of the ecosystem (from the market caps and 24h changes above), and the token group labels in the breakdown. Everything else is a CoinGecko figure shown as fetched.

## How Solana is used

- **The whole product is Solana.** Every panel is about the Solana ecosystem: its tokens, its market cap, SOL's price and supply, and what is trending on Solana.
- **SOL price and staking-relevant stats.** The dashboard tracks SOL's price over 7 and 30 days and shows circulating supply, total supply, all-time high and distance from it, the figures a staker watches before any yield calculation.
- **Solana ecosystem category.** The leaderboard, breakdown and movers all come from CoinGecko's `solana-ecosystem` category, so the numbers describe Solana, not the wider market.
- **Solana token charting.** Any ecosystem token can be charted, from SOL and liquid staking tokens such as Jito Staked SOL to DeFi tokens such as Jupiter and Raydium.

## Local development

`dev-proxy.py` is a small dev-only proxy that forwards requests to the CoinGecko API. It exists for environments where the browser has no direct internet access (for example, taking screenshots in a sandboxed headless browser). It is not part of the shipped app.

```bash
python3 dev-proxy.py   # listens on http://localhost:8472
# open http://localhost:8000/?apiBase=http://localhost:8472
```

## Attribution

Data by [CoinGecko](https://www.coingecko.com). Prices, market caps, charts and trending data are CoinGecko data; SolanaPulse groups tokens, draws the charts and writes the digest from those numbers. Group labels and digest wording are SolanaPulse's own. Not financial advice.

## Team

- Adedeji Adekunle - [@Chrixprime](https://x.com/Chrixprime) on X, [Da2ja3](https://github.com/Da2ja3) on GitHub.

Built 10 December 2026, during the Long Tail hackathon build window (1–15 December 2026).
