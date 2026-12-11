const { rpc, send } = require('../_lib');
module.exports = async (req, res) => {
  try {
    const [supply, epoch] = await Promise.all([rpc('getSupply'), rpc('getEpochInfo')]);
    return send(res, 200, { source: 'Solana Mainnet RPC', totalSupply: Number(supply.value.total) / 1e9, circulatingSupply: Number(supply.value.circulating) / 1e9, nonCirculatingSupply: Number(supply.value.nonCirculating) / 1e9, epoch: epoch.epoch, slot: epoch.absoluteSlot, blockHeight: epoch.blockHeight, updatedAt: new Date().toISOString() });
  } catch (error) { return send(res, 502, { error: error.message }); }
};
