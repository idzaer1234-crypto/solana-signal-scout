const { BASE, send } = require('./_lib');
module.exports = async (req, res) => {
  try {
    const key = process.env.COINGECKO_API_KEY;
    if (!key) return send(res, 503, { error: 'CoinGecko API key is not configured' });
    const response = await fetch(BASE + '/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=30&page=1&sparkline=false', { headers: { 'x-cg-pro-api-key': key }, signal: AbortSignal.timeout(15000) });
    const data = await response.json();
    if (!response.ok) return send(res, response.status, { error: data.error || data.status?.error_message || 'CoinGecko request failed' });
    const rows = data.map(c => {
      const vol = Number(c.total_volume || 0), cap = Number(c.market_cap || 0), change = Number(c.price_change_percentage_24h || 0);
      const liquidity = cap > 0 ? Math.min(1, vol / cap) : 0;
      const score = Math.max(0, Math.min(100, Math.round(50 + change * 1.4 + liquidity * 25 + (c.market_cap_rank ? Math.max(0, 15 - Math.log10(c.market_cap_rank) * 3) : 0))));
      return { ...c, signal_score: score, volume_to_mcap: cap ? vol / cap : 0 };
    });
    return send(res, 200, { source: 'CoinGecko API', currency: 'USD', updatedAt: new Date().toISOString(), data: rows });
  } catch (error) { return send(res, 502, { error: error.message }); }
};
