const http = require('http');
const fs = require('fs');
const path = require('path');
const env = Object.fromEntries(fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter(x => x.includes('=')).map(x => { const i=x.indexOf('='); return [x.slice(0,i), x.slice(i+1)]; }));
const PORT = Number(env.PORT || 3000);
const BASE = env.COINGECKO_API_BASE || 'https://pro-api.coingecko.com/api/v3';
const RPC = env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';
const MIME = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8'};
async function rpc(method, params=[]) {
  const r = await fetch(RPC, {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(12000)});
  if (!r.ok) throw new Error('Solana RPC HTTP '+r.status);
  const j = await r.json(); if (j.error) throw new Error(j.error.message || 'Solana RPC error'); return j.result;
}
async function route(req,res) {
  const u = new URL(req.url,'http://localhost');
  const send=(code,obj)=>{res.writeHead(code,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});res.end(JSON.stringify(obj));};
  try {
    if (u.pathname==='/api/health') return send(200,{ok:true,coingeckoConfigured:Boolean(env.COINGECKO_API_KEY),solanaRpc:RPC});
    if (u.pathname==='/api/markets') {
      if (!env.COINGECKO_API_KEY) return send(503,{error:'CoinGecko API key is not configured'});
      const r=await fetch(BASE+'/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=30&page=1&sparkline=false',{headers:{'x-cg-pro-api-key':env.COINGECKO_API_KEY},signal:AbortSignal.timeout(15000)});
      const data=await r.json(); if(!r.ok) return send(r.status,{error:data.error || data.status?.error_message || 'CoinGecko request failed'});
      const rows=data.map(c=>{const vol=Number(c.total_volume||0),cap=Number(c.market_cap||0),change=Number(c.price_change_percentage_24h||0);const liquidity=cap>0?Math.min(1,vol/cap):0;const score=Math.max(0,Math.min(100,Math.round(50+change*1.4+liquidity*25+(c.market_cap_rank?Math.max(0,15-Math.log10(c.market_cap_rank)*3):0))));return {...c,signal_score:score,volume_to_mcap:cap?vol/cap:0};});
      return send(200,{source:'CoinGecko API',currency:'USD',updatedAt:new Date().toISOString(),data:rows});
    }
    if (u.pathname==='/api/solana/network') {
      const [supply,epoch]=await Promise.all([rpc('getSupply'),rpc('getEpochInfo')]);
      return send(200,{source:'Solana Mainnet RPC',totalSupply:Number(supply.value.total)/1e9,circulatingSupply:Number(supply.value.circulating)/1e9,nonCirculatingSupply:Number(supply.value.nonCirculating)/1e9,epoch:epoch.epoch,slot:epoch.absoluteSlot,blockHeight:epoch.blockHeight,updatedAt:new Date().toISOString()});
    }
    if (u.pathname==='/api/solana/token') {
      const mint=u.searchParams.get('mint'); if(!mint || mint.length>64) return send(400,{error:'Provide a valid mint address'});
      const result=await rpc('getTokenSupply',[mint,{commitment:'confirmed'}]);
      return send(200,{source:'Solana Mainnet RPC',mint,amount:result.value.amount,decimals:result.value.decimals,uiAmount:result.value.uiAmount,updatedAt:new Date().toISOString()});
    }
    const file=u.pathname==='/'?'index.html':u.pathname.replace(/^\//,'');
    const full=path.join(__dirname,'public',file); if(!full.startsWith(path.join(__dirname,'public')+path.sep)) return send(403,{error:'Forbidden'});
    fs.readFile(full,(err,buf)=>{if(err){res.writeHead(404);return res.end('Not found');}res.writeHead(200,{'content-type':MIME[path.extname(full)]||'application/octet-stream'});res.end(buf);});
  } catch(e) { send(502,{error:e.message}); }
}
http.createServer((req,res)=>{route(req,res);}).listen(PORT,'0.0.0.0',()=>console.log(`Solana Signal Scout running on http://127.0.0.1:${PORT}`));
