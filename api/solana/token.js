const { rpc, send } = require('../_lib');
module.exports = async (req, res) => {
  try {
    const mint = new URL(req.url, 'https://local.invalid').searchParams.get('mint');
    if (!mint || mint.length > 64) return send(res, 400, { error: 'Provide a valid mint address' });
    const result = await rpc('getTokenSupply', [mint, { commitment: 'confirmed' }]);
    return send(res, 200, { source: 'Solana Mainnet RPC', mint, amount: result.value.amount, decimals: result.value.decimals, uiAmount: result.value.uiAmount, updatedAt: new Date().toISOString() });
  } catch (error) { return send(res, 502, { error: error.message }); }
};
