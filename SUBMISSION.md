# Long Tail Hackathon — Submission Package (Prepared, Not Submitted)

## Intended track
Analytics, Data & Media

## Project
**Solana Signal Scout — Find the signal. Verify the source.**

A read-only Solana research dashboard combining CoinGecko market data with direct Solana Mainnet verification. It presents a top-30 market snapshot, an experimental transparent Scout Score, SOL supply and network context, and SPL mint-supply checks. It does not connect wallets, sign transactions, accept deposits, or trade.

## Links
- Live demo: https://solana-signal-scout.vercel.app
- Public source: https://github.com/idzaer1234-crypto/solana-signal-scout
- Build story: https://solana-signal-scout.vercel.app/long-tail-build-story.html

## CoinGecko API usage
The server-side `/api/markets` endpoint requests CoinGecko market data for the top 30 assets by market capitalization, including USD price, market cap, 24-hour volume, and 24-hour price change. The server derives volume-to-market-cap ratio and an experimental Scout Score. The API key is stored as a server-side Vercel environment variable and is not exposed to browser code.

## Solana integration
The app reads Solana Mainnet through JSON-RPC:
- `getSupply` — SOL total and circulating supply.
- `getEpochInfo` — epoch, slot, and block-height context.
- `getTokenSupply` — direct SPL mint supply verification.

All chain interactions are read-only.

## What was built
The project README and build story describe the work as implemented during the 1–15 December 2026 build window: CoinGecko-powered market view and scoring heuristic, Solana Mainnet supply/network verification, SPL mint verification, responsive interface, Vercel serverless API routes, and server-side API-key handling.

## Limitations disclosed
The current market view covers the top 30 assets by market capitalization; it is not a comprehensive long-tail token discovery engine. Scout Score is an experimental sorting heuristic, not a prediction or validated trading signal. The app does not provide historical backtesting, portfolio tracking, alerts, wallet analytics, or automated trading.

## Submission media checklist — still required
- [ ] Public demo video, maximum 3 minutes, with a shareable link.
- [ ] Two to four clear screenshots or GIFs of the live app.
- [ ] Confirm the demo and all API routes are reachable immediately before submission.

Do not mark these media items complete until the actual files and public links exist.

## Submission status
This file is a prepared copy of the entry information only. It is **not** a Superteam Earn submission and does not imply acceptance or an approved late entry. The event's published deadline was 15 December 2026. Submit only if the organizer explicitly authorizes a late entry or reopens the official submission flow.
