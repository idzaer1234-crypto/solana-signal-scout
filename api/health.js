const { RPC, send } = require('./_lib');
module.exports = (req, res) => send(res, 200, { ok: true, coingeckoConfigured: Boolean(process.env.COINGECKO_API_KEY), solanaRpc: RPC });
