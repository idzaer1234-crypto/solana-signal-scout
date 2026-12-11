const RPC = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';
const BASE = process.env.COINGECKO_API_BASE || 'https://pro-api.coingecko.com/api/v3';
function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(body));
}
async function rpc(method, params = []) {
  const response = await fetch(RPC, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }), signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error('Solana RPC HTTP ' + response.status);
  const json = await response.json();
  if (json.error) throw new Error(json.error.message || 'Solana RPC error');
  return json.result;
}
module.exports = { RPC, BASE, send, rpc };
