# Long-tail token discovery — feature branch

## What changed

This branch adds a server-side discovery endpoint at `GET /api/discover?q=TOKEN_OR_PROJECT_NAME` and a browser search section below the existing Top 30 market table.

The endpoint:
1. Validates the query (2–80 characters).
2. Uses the server-side `COINGECKO_API_KEY` to search CoinGecko.
3. Looks up market data for up to 15 matching coin IDs.
4. Returns the existing experimental Scout Score and volume-to-market-cap ratio.

The API key is never returned to the browser. The endpoint is read-only and does not connect a wallet, sign transactions, trade, or move funds.

## Local verification

With the project running and `COINGECKO_API_KEY` configured:

```sh
curl -i "http://localhost:3000/api/discover?q=solana"
curl -i "http://localhost:3000/api/discover?q=x"
```

Expected behavior:
- A valid query returns HTTP 200 and a `data` array (which may be empty).
- A query shorter than 2 characters returns HTTP 400.
- A missing API key returns HTTP 503.
- Non-GET requests return HTTP 405.

## Important limitations

- Search results depend on CoinGecko API access, availability, and rate limits.
- The endpoint returns at most 15 CoinGecko matches; it is not a complete index of every Solana token or every long-tail asset.
- CoinGecko market metadata is not proof that a token is safe, legitimate, or deployed on Solana.
- The existing Scout Score remains an experimental sorting heuristic, not a predictive signal or investment recommendation.
- The GitHub PR's Vercel integration reported a preview deployment as Ready, but direct runtime verification of the preview and CoinGecko credential availability has not yet been completed. Screenshots, peer feedback, and any event submission remain outstanding.

## Prior work disclosure

This is an incremental feature on the existing Solana Signal Scout repository. The original dashboard, CoinGecko top-30 market view, Solana Mainnet read-only metrics, SPL mint-supply lookup, and deployment setup predate this branch. The new work in this branch is the server-side CoinGecko search-and-market-lookup endpoint.
