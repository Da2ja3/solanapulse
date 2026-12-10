# SolanaPulse - Superteam submission details

Track: **Long Tail: Analytics, Data & Media with CoinGecko Data** (Superteam x CoinGecko Long Tail hackathon)

## Project title

SolanaPulse

## Short description

An analytics dashboard for the Solana ecosystem, built on live CoinGecko data. It shows the key figures (SOL price, ecosystem market cap, SOL's share, global market cap, ecosystem volume), a 7-day and 30-day price chart for SOL or any ecosystem token, a market-cap breakdown by group (SOL, DeFi, wrapped assets, tokenised assets, meme coins, liquid staking, gaming and infrastructure), top 24h movers, trending narratives, and a short daily market digest written from the fetched numbers with every figure traceable to its CoinGecko endpoint. Stablecoins are excluded or shown apart, so the numbers describe the real market. Static site, no build step, no API key needed.

## Links

- Live demo: https://da2ja3.github.io/solanapulse/ (placeholder - goes live once GitHub Pages is enabled)
- Public GitHub repo: https://github.com/Da2ja3/solanapulse (placeholder - repo still to be created)
- Demo video: (to be recorded and uploaded; shot list in `DEMO_VIDEO_SHOTLIST.md`, target 2:30, limit 3:00)

## Team

Adedeji Adekunle - [@Chrixprime](https://x.com/Chrixprime) on X, [Da2ja3](https://github.com/Da2ja3) on GitHub.

## Submission checklist

- [x] App built and verified live with real CoinGecko data (10 Dec 2026)
- [x] README with setup steps, `.env.example`, "How CoinGecko API is used" and "How Solana is used" sections, 3 screenshots
- [x] CoinGecko data attributed wherever shown ("Data by CoinGecko")
- [ ] Demo video recorded, uploaded and link pasted above
- [ ] GitHub repo created and Pages enabled; live demo link verified
- [ ] Entry submitted on Superteam Earn (Analytics, Data & Media track) before 15 Dec 2026, 23:59 UTC
- [ ] Post about the build on X tagging @coingecko_api and @superteam

## Notes

- No API key is committed anywhere in the repo. The app runs on the CoinGecko public API; the Analyst key is used only server-side through the Netlify proxy when set as an environment variable.
- Distinct from AgentLens (the AI Agents track entry, already submitted): SolanaPulse has no agent briefs, no watchlist and no wallet connect. It is a dashboard: KPIs, charts, breakdown bars, a data-traced digest, movers and trending narratives.
