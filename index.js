const CHAINS = [
  { id: "bsc", name: "BNB Smart Chain", family: "EVM", chainId: "56", status: "Public market lookup" },
  { id: "ethereum", name: "Ethereum", family: "EVM", chainId: "1", status: "Public market lookup" },
  { id: "base", name: "Base", family: "EVM", chainId: "8453", status: "Public market lookup" },
  { id: "arbitrum", name: "Arbitrum", family: "EVM", chainId: "42161", status: "Public market lookup" },
  { id: "polygon", name: "Polygon", family: "EVM", chainId: "137", status: "Public market lookup" },
  { id: "solana", name: "Solana", family: "Non-EVM", chainId: "solana", status: "Public market lookup" },
  { id: "ton", name: "TON", family: "Non-EVM", chainId: "ton", status: "Public market lookup; verify token coverage" }
];

const json = (data, status = 200) => new Response(JSON.stringify(data, null, 2), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

async function handleApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === "/health" || path === "/api/health") {
    return json({ status: "ok", service: "multi-chain-crypto-intelligence", mode: "read-only", liveTrading: false });
  }

  if (path === "/api/chains") {
    return json({ items: CHAINS });
  }

  if (path === "/api/trading/status") {
    return json({ mode: "paper", liveTrading: false, orderExecution: false, manualApprovalRequired: true });
  }

  if (path === "/api/market/price") {
    const symbol = (url.searchParams.get("symbol") || "BTCUSDT").toUpperCase();
    if (!/^[A-Z0-9]{5,20}$/.test(symbol)) return json({ error: "Invalid symbol" }, 400);
    try {
      const upstream = await fetch(`https://api.binance.com/api/v3/ticker/price?symbol=${encodeURIComponent(symbol)}`, {
        headers: { "accept": "application/json" }
      });
      const body = await upstream.json();
      if (!upstream.ok) return json({ error: body.msg || "Market provider error" }, upstream.status);
      return json({ symbol: body.symbol, price: Number(body.price), provider: "Binance public API" });
    } catch {
      return json({ error: "Market provider unavailable" }, 502);
    }
  }

  const scanMatch = path.match(/^\/api\/scanner\/token\/([a-z0-9-]+)\/([^/]+)$/i);
  if (scanMatch) {
    const chain = CHAINS.find(item => item.id === scanMatch[1].toLowerCase());
    if (!chain) return json({ error: "Unsupported chain" }, 400);
    let address;
    try { address = decodeURIComponent(scanMatch[2]); } catch { return json({ error: "Invalid address encoding" }, 400); }
    if (!address || address.length > 128 || /\s/.test(address)) return json({ error: "Invalid token address" }, 400);
    try {
      const upstream = await fetch(`https://api.dexscreener.com/token-pairs/v1/${encodeURIComponent(chain.chainId)}/${encodeURIComponent(address)}`, {
        headers: { "accept": "application/json" }
      });
      if (!upstream.ok) return json({ error: `DexScreener returned ${upstream.status}` }, 502);
      const pairs = await upstream.json();
      const list = Array.isArray(pairs) ? pairs : [];
      return json({ chain: chain.id, address, pairCount: list.length, pairs: list.slice(0, 20).map(pair => ({
        chainId: pair.chainId,
        dexId: pair.dexId,
        url: pair.url,
        pairAddress: pair.pairAddress,
        baseToken: pair.baseToken,
        quoteToken: pair.quoteToken,
        priceUsd: pair.priceUsd,
        liquidity: pair.liquidity,
        volume: pair.volume,
        priceChange: pair.priceChange,
        fdv: pair.fdv,
        marketCap: pair.marketCap
      })), provider: "DexScreener public API" });
    } catch {
      return json({ error: "Token data provider unavailable" }, 502);
    }
  }

  return json({ error: "Not found" }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/health" || url.pathname.startsWith("/api/")) {
      return handleApi(request, env);
    }
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response("Static assets binding is not configured", { status: 500 });
  }
};
