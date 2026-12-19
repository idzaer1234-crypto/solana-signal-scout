const { BASE, send } = require('./_lib');

module.exports = async (req, res) => {
  if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });

  const query = String(req.query?.q || '').trim();
  if (query.length < 2 || query.length > 80) {
    return send(res, 400, { error: 'Search query must be between 2 and 80 characters' });
  }

  const key = process.env.COINGECKO_API_KEY;
  if (!key) return send(res, 503, { error: 'CoinGecko API key is not configured' });

  const headers = { 'x-cg-pro-api-key': key };
  const timeout = { signal: AbortSignal.timeout(12000) };

  try {
    const searchUrl = new URL(BASE + '/search');
    searchUrl.searchParams.set('query', query);
    const searchResponse = await fetch(searchUrl, { headers, ...timeout });
    const searchData = await searchResponse.json();
    if (!searchResponse.ok) {
      return send(res, searchResponse.status, {
        error: searchData.error || searchData.status?.error_message || 'CoinGecko search failed'
      });
    }

    const matches = (searchData.coins || [])
      .filter(coin => coin.id && coin.name)
      .slice(0, 15);

    if (!matches.length) {
      return send(res, 200, {
        source: 'CoinGecko API',
        query,
        updatedAt: new Date().toISOString(),
        data: []
      });
    }

    const marketUrl = new URL(BASE + '/coins/markets');
    marketUrl.searchParams.set('vs_currency', 'usd');
    marketUrl.searchParams.set('ids', matches.map(coin => coin.id).join(','));
    marketUrl.searchParams.set('order', 'market_cap_desc');
    marketUrl.searchParams.set('per_page', '15');
    marketUrl.searchParams.set('page', '1');
    marketUrl.searchParams.set('sparkline', 'false');

    const marketResponse = await fetch(marketUrl, { headers, ...timeout });
    const marketData = await marketResponse.json();
    if (!marketResponse.ok) {
      return send(res, marketResponse.status, {
        error: marketData.error || marketData.status?.error_message || 'CoinGecko market lookup failed'
      });
    }

    const data = marketData.map(coin => {
      const volume = Number(coin.total_volume || 0);
      const cap = Number(coin.market_cap || 0);
      const change = Number(coin.price_change_percentage_24h || 0);
      const liquidity = cap > 0 ? Math.min(1, volume / cap) : 0;
      const score = Math.max(0, Math.min(100, Math.round(
        50 + change * 1.4 + liquidity * 25 +
        (coin.market_cap_rank ? Math.max(0, 15 - Math.log10(coin.market_cap_rank) * 3) : 0)
      )));
      return {
        ...coin,
        signal_score: score,
        volume_to_mcap: cap ? volume / cap : 0
      };
    });

    return send(res, 200, {
      source: 'CoinGecko API',
      query,
      updatedAt: new Date().toISOString(),
      count: data.length,
      data
    });
  } catch (error) {
    return send(res, 502, { error: error.message || 'Token discovery request failed' });
  }
};
