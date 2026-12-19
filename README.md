# Solana Signal Scout

A read-only Solana research dashboard that combines live CoinGecko market data with direct Solana Mainnet verification.

## Live demo

https://solana-signal-scout.vercel.app

## Long Tail build story

Read the published article: https://solana-signal-scout.vercel.app/long-tail-build-story.html

## What it does

- Shows a live top-30 market snapshot from CoinGecko.
- Calculates a transparent experimental Scout Score from 24-hour price change, volume-to-market-cap ratio and market-cap rank.
- Reads SOL total/circulating supply, epoch, slot and block height from Solana Mainnet JSON-RPC.
- Verifies an SPL token mint's supply directly against Solana Mainnet.
- Supports filtering and manual refresh.
- Searches CoinGecko beyond the top-30 list through `/api/discover`, with up to 15 matching market-data results.
- Read-only: no wallet connection, signing, deposits or trading.

## How CoinGecko API is used

The server-side `/api/markets` endpoint requests the CoinGecko markets API for the top 30 assets by market capitalization, including USD price, market cap, 24-hour volume and 24-hour price change. The server computes the volume-to-market-cap ratio and the experimental Scout Score. The API key is stored as a sensitive Production environment variable on Vercel and is never sent to the browser.

**Attribution:** Market data is provided by CoinGecko API. The live dashboard labels the market-data source in its interface.

## How Solana is used

The app makes read-only JSON-RPC requests to Solana Mainnet:
- `getSupply` for total and circulating SOL supply.
- `getEpochInfo` for epoch, slot and block-height context.
- `getTokenSupply` for direct SPL mint supply verification.

No transaction is created or signed and no wallet is required.

## What was built during the hackathon (1–15 Dec 2026)

This project was implemented for the Long Tail build window starting 1 December 2026. Work in this window includes the CoinGecko-powered market dashboard and scoring heuristic, Solana Mainnet supply/network verification, SPL mint verification, responsive UI, Vercel serverless API routes, deployment configuration, and security hardening for the server-side API key.

## Run locally in Termux

Requirements: Node.js 18+.

```sh
cd ~/projects/solana-signal-scout
cp .env.example .env
# Add your own CoinGecko Pro API key to .env. Never commit or share it.
chmod 600 .env
node dev-server.cjs
```

Open http://localhost:3000 on the same device.

## Deploy

The repository includes Vercel-compatible serverless endpoints under `api/` and a `vercel.json` configuration. Set `COINGECKO_API_KEY` as a sensitive Production environment variable. `SOLANA_RPC_URL` is optional and defaults to the public Solana Mainnet RPC.

## API routes

- `GET /api/health`
- `GET /api/markets`
- `GET /api/discover?q=TOKEN_OR_PROJECT_NAME`
- `GET /api/solana/network`
- `GET /api/solana/token?mint=MINT_ADDRESS`

## Scout Score and limitations

The 0–100 score is an experimental heuristic using 24-hour price change, volume-to-market-cap ratio and market-cap rank. It is not predictive and is not investment advice. The current market view covers the top 30 assets by market capitalization; it is not yet a comprehensive long-tail token discovery engine. Market data availability depends on the CoinGecko API plan and rate limits; on-chain data depends on RPC availability.

## Security

- The CoinGecko key is read only by the server and sent upstream in the `x-cg-pro-api-key` header.
- `.env` and `.env.*` are excluded by `.gitignore`; `.env.example` contains placeholders only.
- All blockchain operations are read-only.
- Never commit real API keys or credentials.

## Data sources

- CoinGecko API: https://docs.coingecko.com/
- Solana JSON-RPC: https://solana.com/docs/rpc
