import axios from 'axios';

export interface Candle {
  t: number;
  o: number;
  h: number;
  l: number;
  c: number;
  v?: number;
}

// Placeholder adapters for future providers
export async function fetchOhlcv(symbol: string, timeframe: string, limit: number = 200): Promise<Candle[]> {
  // Route all OHLCV through backend API for consistency
  try {
    const { data } = await axios.get(`/api/market/ohlcv`, { params: { symbol, timeframe, limit } });
    const rows = (data?.data || []).map((d: any) => ({
      t: new Date(d.time).getTime(),
      o: d.open,
      h: d.high,
      l: d.low,
      c: d.close,
      v: d.volume,
    }));
    return rows;
  } catch (e) {
    return [];
  }
}

export async function fetchEconomicCalendar(date: string): Promise<any[]> {
  try {
    const { data } = await axios.get('/api/news/economic-calendar', {
      params: { includeVolatilities: 'NONE;LOW;MEDIUM;HIGH' }
    });
    return data.calendar || [];
  } catch (error) {
    console.error('Error fetching economic calendar:', error);
    return [];
  }
}

export async function fetchUltimateEconomicCalendar(from: string, to: string, countries = 'US,DE'): Promise<any[]> {
  try {
    const { data } = await axios.get('/api/news/ultimate-calendar', {
      params: { from, to, countries }
    });
    return data.calendar || [];
  } catch (error) {
    console.error('Error fetching ultimate economic calendar:', error);
    return [];
  }
}

export function connectBinanceWs(symbols: string[], onMessage: (msg: any) => void) {
  if (!symbols.length) return () => {};
  const streams = symbols.map(s => `${s.toLowerCase()}@miniTicker`).join('/');
  const ws = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streams}`);
  ws.onmessage = (ev) => {
    try {
      const payload = JSON.parse(ev.data);
      onMessage(payload);
    } catch {}
  };
  ws.onerror = () => {
    try { ws.close(); } catch {}
  };
  return () => {
    try { ws.close(); } catch {}
  };
}

// Utility functions for timeframe mapping
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function mapTimeframeToBinance(tf: string): string {
  switch (tf) {
    case '1m': return '1m';
    case '5m': return '5m';
    case '15m': return '15m';
    case '1h': return '1h';
    case '4h': return '4h';
    case '1d': return '1d';
    default: return '15m';
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function mapTimeframeToTwelveData(tf: string): string {
  switch (tf) {
    case '1m': return '1min';
    case '5m': return '5min';
    case '15m': return '15min';
    case '1h': return '1h';
    case '4h': return '4h';
    case '1d':
    case '1D':
    case 'D':
      return '1day';
    default: return '1h';
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function mapTimeframeToAlphaVantage(tf: string): { type: 'intraday' | 'daily'; interval: '1min' | '5min' | '15min' | '30min' | '60min' } | { type: 'daily'; interval: '1day' } {
  switch (tf) {
    case '1m': return { type: 'intraday', interval: '1min' };
    case '5m': return { type: 'intraday', interval: '5min' };
    case '15m': return { type: 'intraday', interval: '15min' };
    case '1h': return { type: 'intraday', interval: '60min' };
    default: return { type: 'daily', interval: '1day' };
  }
}

// New API functions for enhanced financial data
export async function fetchCrypto24hrTicker(): Promise<any[]> {
  try {
    const { data } = await axios.get('/api/market/crypto/24hr');
    return data.data || [];
  } catch (error) {
    console.error('Error fetching 24hr ticker:', error);
    return [];
  }
}

export async function fetchCryptoExchangeInfo(symbol = 'ETHBTC'): Promise<any> {
  try {
    const { data } = await axios.get('/api/market/crypto/exchange-info', {
      params: { symbol }
    });
    return data.data || {};
  } catch (error) {
    console.error('Error fetching exchange info:', error);
    return {};
  }
}

export async function fetchCryptoPrice(symbol: string): Promise<any> {
  try {
    const { data } = await axios.get('/api/market/crypto/price', {
      params: { symbol }
    });
    return data.data || null;
  } catch (error) {
    console.error('Error fetching crypto price:', error);
    return null;
  }
}

export async function fetchCryptoMarketData(symbols: string[] = ['BTCUSDT', 'ETHUSDT', 'ADAUSDT']): Promise<any> {
  try {
    const { data } = await axios.get('/api/market/crypto/market-data', {
      params: { symbols: symbols.join(',') }
    });
    return data;
  } catch (error) {
    console.error('Error fetching crypto market data:', error);
    return { ticker24hr: [], exchangeInfo: [], symbols: [], timestamp: new Date().toISOString() };
  }
}

export async function fetchMutualFundRatings(symbol: string): Promise<any> {
  try {
    const { data } = await axios.get('/api/market/mutual-funds/ratings', {
      params: { symbol }
    });
    return data.data || {};
  } catch (error) {
    console.error('Error fetching mutual fund ratings:', error);
    return {};
  }
}

export async function fetchMarketOverview(): Promise<any> {
  try {
    const { data } = await axios.get('/api/market/overview');
    return data;
  } catch (error) {
    console.error('Error fetching market overview:', error);
    return { crypto: [], economicEvents: [], timestamp: new Date().toISOString() };
  }
}

export async function fetchForexNews(): Promise<any[]> {
  try {
    const { data } = await axios.get('/api/news/forex-news');
    return data.news || [];
  } catch (error) {
    console.error('Error fetching forex news:', error);
    return [];
  }
}

export async function fetchForexArticleDetails(requestId: string, articleId: string): Promise<any> {
  try {
    const { data } = await axios.get(`/api/news/forex-article/${requestId}/${articleId}`);
    return data.article || {};
  } catch (error) {
    console.error('Error fetching forex article details:', error);
    return {};
  }
}

export async function fetchComprehensiveNewsAndCalendar(date?: string): Promise<any> {
  try {
    const { data } = await axios.get('/api/news/comprehensive', {
      params: date ? { date } : {}
    });
    return data;
  } catch (error) {
    console.error('Error fetching comprehensive news and calendar:', error);
    return {
      economicCalendar: [],
      ultimateCalendar: [],
      forexNews: [],
      date: date || new Date().toISOString().split('T')[0],
      timestamp: new Date().toISOString()
    };
  }
}


