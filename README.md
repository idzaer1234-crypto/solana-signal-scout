# Solana Signal Scout

A read-only research terminal combining CoinGecko market data with live Solana Mainnet supply and network metrics.

## Live demo
The hosted demo URL will be added after deployment verification.

## Features
- CoinGecko top-30 market snapshot with an experimental, transparent Scout Score.
- Live SOL total/circulating supply, epoch and slot from Solana Mainnet RPC.
- Direct SPL token supply verification by mint address.
- Responsive browser interface with asset filtering and manual refresh.
- No wallet connection, transaction signing, deposits or trading.

## Architecture
- Frontend: plain HTML, CSS and browser JavaScript in public/.
- Local development server: Node.js native HTTP server in local-server.js.
- Hosted API: Vercel serverless functions in api/.
- Market data: CoinGecko API; on-chain data: Solana Mainnet JSON-RPC.
- No third-party runtime packages are required.

## Run locally in Termux
Requirements: Node.js 18+.

    cd ~/projects/solana-signal-scout
    cp .env.example .env
    # Put your own CoinGecko Pro API key in .env; never commit or share it.
    chmod 600 .env
    node local-server.js

Open http://localhost:3000 on the same device.

## Deploy
The repository includes Vercel-compatible serverless endpoints under api/ and a vercel.json configuration. Set COINGECKO_API_KEY as an encrypted environment variable in the hosting project before relying on market data. SOLANA_RPC_URL is optional and defaults to the public Solana Mainnet RPC.

## API routes
- GET /api/health
- GET /api/markets
- GET /api/solana/network
- GET /api/solana/token?mint=MINT_ADDRESS

## Scout Score
The 0–100 score is an experimental heuristic using 24-hour price change, volume-to-market-cap ratio and market-cap rank. It is not predictive and is not investment advice.

## Security and limitations
- The CoinGecko key is read only by the server and sent upstream in the x-cg-pro-api-key header. It is never included in browser code or API responses.
- .env and .env.* are excluded by .gitignore; .env.example contains placeholders only.
- All blockchain operations are read-only. The app cannot connect wallets, sign transactions, deposit funds or trade.
- Market data availability depends on the CoinGecko API plan and rate limits; on-chain data depends on RPC availability.

## Data sources
- CoinGecko API: https://docs.coingecko.com/
- Solana JSON RPC: https://solana.com/docs/rpc
