import axios from 'axios';

// TypeScript interfaces for structured data
export interface EconomicEvent {
  id: string;
  time: string;
  currency: string;
  event: string;
  impact: string;
  forecast?: number | string;
  previous?: number | string;
  actual?: number | string;
}

export interface CryptoTicker {
  symbol: string;
  priceChange: string;
  priceChangePercent: string;
  weightedAvgPrice: string;
  prevClosePrice: string;
  lastPrice: string;
  lastQty: string;
  bidPrice: string;
  askPrice: string;
  openPrice: string;
  highPrice: string;
  lowPrice: string;
  volume: string;
  quoteVolume: string;
  openTime: number;
  closeTime: number;
  firstId: number;
  lastId: number;
  count: number;
}

export interface ForexNewsArticle {
  id: string;
  title: string;
  content: string;
  publishedAt: string;
  currency: string;
  impact?: 'low' | 'medium' | 'high';
  sentiment?: 'bullish' | 'bearish' | 'neutral';
}

export interface MarketOverview {
  crypto: CryptoTicker[];
  economicEvents: EconomicEvent[];
  timestamp: string;
}

export interface ComprehensiveMarketData {
  economicCalendar: EconomicEvent[];
  ultimateCalendar: EconomicEvent[];
  forexNews: ForexNewsArticle[];
  date: string;
  timestamp: string;
}

/**
 * Enhanced Financial Data Service
 * Provides typed interfaces and error handling for all financial APIs
 */
export class FinancialDataService {
  private static baseURL = '/api';

  /**
   * Fetches comprehensive economic calendar data
   */
  static async getEconomicCalendar(includeVolatilities = 'NONE;LOW;MEDIUM;HIGH'): Promise<EconomicEvent[]> {
    try {
      const { data } = await axios.get(`${this.baseURL}/news/economic-calendar`, {
        params: { includeVolatilities }
      });
      return this.normalizeEconomicEvents(data.calendar || []);
    } catch (error) {
      console.error('Error fetching economic calendar:', error);
      return [];
    }
  }

  /**
   * Fetches ultimate economic calendar with date range
   */
  static async getUltimateEconomicCalendar(from: string, to: string, countries = 'US,DE'): Promise<EconomicEvent[]> {
    try {
      const { data } = await axios.get(`${this.baseURL}/news/ultimate-calendar`, {
        params: { from, to, countries }
      });
      return this.normalizeEconomicEvents(data.calendar || []);
    } catch (error) {
      console.error('Error fetching ultimate economic calendar:', error);
      return [];
    }
  }

  /**
   * Fetches 24-hour cryptocurrency ticker data
   */
  static async getCrypto24hrTicker(): Promise<CryptoTicker[]> {
    try {
      const { data } = await axios.get(`${this.baseURL}/market/crypto/24hr`);
      return data.data || [];
    } catch (error) {
      console.error('Error fetching 24hr ticker:', error);
      return [];
    }
  }

  /**
   * Fetches cryptocurrency exchange information
   */
  static async getCryptoExchangeInfo(symbol = 'ETHBTC'): Promise<any> {
    try {
      const { data } = await axios.get(`${this.baseURL}/market/crypto/exchange-info`, {
        params: { symbol }
      });
      return data.data || {};
    } catch (error) {
      console.error('Error fetching exchange info:', error);
      return {};
    }
  }

  /**
   * Fetches real-time cryptocurrency price
   */
  static async getCryptoPrice(symbol: string): Promise<{ symbol: string; price: string } | null> {
    try {
      const { data } = await axios.get(`${this.baseURL}/market/crypto/price`, {
        params: { symbol }
      });
      return data.data;
    } catch (error) {
      console.error('Error fetching crypto price:', error);
      return null;
    }
  }

  /**
   * Fetches comprehensive cryptocurrency market data
   */
  static async getCryptoMarketData(symbols: string[] = ['BTCUSDT', 'ETHUSDT', 'ADAUSDT']): Promise<{
    ticker24hr: CryptoTicker[];
    exchangeInfo: any[];
    symbols: string[];
    timestamp: string;
  }> {
    try {
      const { data } = await axios.get(`${this.baseURL}/market/crypto/market-data`, {
        params: { symbols: symbols.join(',') }
      });
      return data;
    } catch (error) {
      console.error('Error fetching crypto market data:', error);
      return { ticker24hr: [], exchangeInfo: [], symbols: [], timestamp: new Date().toISOString() };
    }
  }

  /**
   * Fetches mutual fund ratings
   */
  static async getMutualFundRatings(symbol: string): Promise<any> {
    try {
      const { data } = await axios.get(`${this.baseURL}/market/mutual-funds/ratings`, {
        params: { symbol }
      });
      return data.data || {};
    } catch (error) {
      console.error('Error fetching mutual fund ratings:', error);
      return {};
    }
  }

  /**
   * Fetches comprehensive market overview
   */
  static async getMarketOverview(): Promise<MarketOverview> {
    try {
      const { data } = await axios.get(`${this.baseURL}/market/overview`);
      return {
        crypto: data.crypto || [],
        economicEvents: this.normalizeEconomicEvents(data.economicEvents || []),
        timestamp: data.timestamp || new Date().toISOString()
      };
    } catch (error) {
      console.error('Error fetching market overview:', error);
      return { crypto: [], economicEvents: [], timestamp: new Date().toISOString() };
    }
  }

  /**
   * Fetches forex news articles
   */
  static async getForexNews(): Promise<ForexNewsArticle[]> {
    try {
      const { data } = await axios.get(`${this.baseURL}/news/forex-news`);
      return this.normalizeForexNews(data.news || []);
    } catch (error) {
      console.error('Error fetching forex news:', error);
      return [];
    }
  }

  /**
   * Fetches specific forex article details
   */
  static async getForexArticleDetails(requestId: string, articleId: string): Promise<ForexNewsArticle | null> {
    try {
      const { data } = await axios.get(`${this.baseURL}/news/forex-article/${requestId}/${articleId}`);
      return this.normalizeForexNewsArticle(data.article);
    } catch (error) {
      console.error('Error fetching forex article details:', error);
      return null;
    }
  }

  /**
   * Fetches comprehensive news and calendar data
   */
  static async getComprehensiveNewsAndCalendar(date?: string): Promise<ComprehensiveMarketData> {
    try {
      const { data } = await axios.get(`${this.baseURL}/news/comprehensive`, {
        params: date ? { date } : {}
      });
      return {
        economicCalendar: this.normalizeEconomicEvents(data.economicCalendar || []),
        ultimateCalendar: this.normalizeEconomicEvents(data.ultimateCalendar || []),
        forexNews: this.normalizeForexNews(data.forexNews || []),
        date: data.date || new Date().toISOString().split('T')[0],
        timestamp: data.timestamp || new Date().toISOString()
      };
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

  /**
   * Normalizes economic events from different API sources
   */
  private static normalizeEconomicEvents(events: any[]): EconomicEvent[] {
    return events.map(event => ({
      id: event.id || event.EventId || event.Id || `${event.time || ''}-${event.event || ''}`,
      time: event.time || event.Date || event.DateUtc || event.datetime || '',
      currency: event.currency || event.Currency || event.Country || '',
      event: event.event || event.Event || event.EventName || event.title || '',
      impact: event.impact || event.Importance || event.Impact || event.volatility || '',
      forecast: event.forecast || event.Forecast || null,
      previous: event.previous || event.Previous || null,
      actual: event.actual || event.Actual || null
    }));
  }

  /**
   * Normalizes forex news from different API sources
   */
  private static normalizeForexNews(articles: any[]): ForexNewsArticle[] {
    return articles.map(article => ({
      id: article.id || article.articleId || `${Date.now()}-${Math.random()}`,
      title: article.title || article.headline || '',
      content: article.content || article.body || article.summary || '',
      publishedAt: article.publishedAt || article.published || article.date || new Date().toISOString(),
      currency: article.currency || article.pair || 'USD',
      impact: article.impact || 'medium',
      sentiment: article.sentiment || 'neutral'
    }));
  }

  /**
   * Normalizes a single forex news article
   */
  private static normalizeForexNewsArticle(article: any): ForexNewsArticle {
    return {
      id: article.id || article.articleId || `${Date.now()}-${Math.random()}`,
      title: article.title || article.headline || '',
      content: article.content || article.body || article.summary || '',
      publishedAt: article.publishedAt || article.published || article.date || new Date().toISOString(),
      currency: article.currency || article.pair || 'USD',
      impact: article.impact || 'medium',
      sentiment: article.sentiment || 'neutral'
    };
  }

  /**
   * Real-time data subscription helper
   */
  static subscribeToRealTimeUpdates(callback: (data: any) => void): () => void {
    const interval = setInterval(async () => {
      try {
        const overview = await this.getMarketOverview();
        callback(overview);
      } catch (error) {
        console.error('Error in real-time update:', error);
      }
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }
}

export default FinancialDataService;
