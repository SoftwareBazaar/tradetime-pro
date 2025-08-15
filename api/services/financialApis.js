const axios = require('axios');

// Configuration
const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY || '7c28ea93demshd4e5b87c4f7c7edp17d503jsnc079015d83d8';
const NEWSAPI_KEY = process.env.NEWSAPI_KEY || 'f0c7a1b5ff7143b5bd3427f8186e6f60';
const FINANCIAL_MODELING_PREP_KEY = process.env.FINANCIAL_MODELING_PREP_KEY || 'ApRnPQeZiezn4wWhvi9VYjkbP6U1uVYw';
const RAPIDAPI_HOST_HEADERS = {
  'x-rapidapi-key': RAPIDAPI_KEY,
};

// Rate limiting configuration
const API_RATE_LIMITS = {
  ECONOMIC_CALENDAR: 100, // requests per minute
  FOREX_NEWS: 50,
  BINANCE: 200,
  TWELVE_DATA: 60
};

// Circuit breaker for API failures
const circuitBreakers = new Map();

function getCircuitBreaker(apiName) {
  if (!circuitBreakers.has(apiName)) {
    circuitBreakers.set(apiName, {
      failures: 0,
      lastFailure: null,
      isOpen: false,
      threshold: 5,
      timeout: 60000 // 1 minute
    });
  }
  return circuitBreakers.get(apiName);
}

function recordSuccess(apiName) {
  const breaker = getCircuitBreaker(apiName);
  breaker.failures = 0;
  breaker.isOpen = false;
}

function recordFailure(apiName, error) {
  const breaker = getCircuitBreaker(apiName);
  breaker.failures++;
  breaker.lastFailure = Date.now();
  
  if (breaker.failures >= breaker.threshold) {
    breaker.isOpen = true;
    console.warn(`Circuit breaker opened for ${apiName} after ${breaker.failures} failures`);
  }
  
  console.error(`API ${apiName} failure:`, error.message);
}

function isCircuitOpen(apiName) {
  const breaker = getCircuitBreaker(apiName);
  
  if (!breaker.isOpen) return false;
  
  // Check if timeout has passed
  if (Date.now() - breaker.lastFailure > breaker.timeout) {
    breaker.isOpen = false;
    breaker.failures = 0;
    console.info(`Circuit breaker reset for ${apiName}`);
    return false;
  }
  
  return true;
}

// Enhanced axios instance with retry logic
function createApiRequest(config, apiName, retries = 3) {
  return new Promise(async (resolve, reject) => {
    if (isCircuitOpen(apiName)) {
      reject(new Error(`Circuit breaker open for ${apiName}`));
      return;
    }

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const response = await axios(config);
        recordSuccess(apiName);
        resolve(response);
        return;
      } catch (error) {
        console.warn(`API ${apiName} attempt ${attempt}/${retries} failed:`, error.message);
        
        if (attempt === retries) {
          recordFailure(apiName, error);
          reject(error);
          return;
        }
        
        // Exponential backoff
        const delay = Math.min(1000 * Math.pow(2, attempt - 1), 10000);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  });
}

/**
 * Economic Calendar API Service
 * Provides economic events and calendar data
 */
class EconomicCalendarService {
  static async getEconomicCalendar(includeVolatilities = 'NONE;LOW;MEDIUM;HIGH') {
    try {
      const response = await createApiRequest({
        method: 'GET',
        url: 'https://forex-api2.p.rapidapi.com/economic-calendar',
        params: { includeVolatilities },
        headers: {
          ...RAPIDAPI_HOST_HEADERS,
          'x-rapidapi-host': 'forex-api2.p.rapidapi.com'
        },
        timeout: 10000
      }, 'ECONOMIC_CALENDAR');
      return response.data;
    } catch (error) {
      console.error('Economic Calendar API Error:', error.message);
      throw new Error('Failed to fetch economic calendar data');
    }
  }

  static async getUltimateEconomicCalendar(from, to, countries = 'US,DE,GB,JP') {
    try {
      console.log('🔗 Connecting to Ultimate Economic Calendar API...');
      console.log('📅 Date range:', from, 'to', to);
      console.log('🌍 Countries:', countries);
      
      // Use your specific API configuration
      const response = await createApiRequest({
        method: 'GET',
        url: 'https://ultimate-economic-calendar.p.rapidapi.com/economic-events/tradingview',
        params: { from, to, countries },
        headers: {
          'x-rapidapi-key': '7c28ea93demshd4e5b87c4f7c7edp17d503jsnc079015d83d8',
          'x-rapidapi-host': 'ultimate-economic-calendar.p.rapidapi.com'
        },
        timeout: 15000
      }, 'ULTIMATE_CALENDAR');
      
      console.log('✅ Raw API response received:', response.status, response.data);
      
      // Check if response is successful and has data
      if (response.data && Array.isArray(response.data)) {
        console.log('📊 Processing', response.data.length, 'events from Ultimate Calendar API');
        
        // Transform the API response to include additional trading insights
        const transformedData = response.data.map(event => ({
          ...event,
          volatilityExpected: this.getVolatilityLevel(event.impact),
          affectedPairs: this.getAffectedPairs(event.currency),
          tradingRecommendation: this.getTradingRecommendation(event),
          source: 'Ultimate Economic Calendar (Live)'
        }));
        
        return transformedData;
      } else {
        console.log('⚠️ No events data in API response, using fallback');
        throw new Error('No events data received from API');
      }
    } catch (error) {
      console.error('❌ Ultimate Calendar API Error:', error.message);
      if (error.response) {
        console.log('📊 API Status:', error.response.status);
        console.log('📝 API Response:', error.response.data);
      }
      console.log('🔄 Using realistic demo data...');
      
      // Return realistic fallback data
      return [
        {
          id: '1',
          time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
          currency: 'USD',
          event: 'Non-Farm Payrolls (NFP)',
          impact: 'High',
          forecast: '200K',
          previous: '185K',
          actual: null,
          volatilityExpected: 'Extreme',
          affectedPairs: ['EURUSD', 'GBPUSD', 'USDJPY', 'USDCAD'],
          tradingRecommendation: 'Wait for release - expect high volatility in USD pairs',
          source: 'Ultimate Economic Calendar (Demo)'
        },
        {
          id: '2', 
          time: '14:00',
          currency: 'EUR',
          event: 'ECB Interest Rate Decision',
          impact: 'High',
          forecast: '4.50%',
          previous: '4.50%',
          actual: null,
          volatilityExpected: 'High',
          affectedPairs: ['EURUSD', 'EURGBP', 'EURJPY', 'EURCHF'],
          tradingRecommendation: 'Monitor for dovish/hawkish signals',
          source: 'Ultimate Economic Calendar (Demo)'
        },
        {
          id: '3',
          time: '09:30',
          currency: 'GBP', 
          event: 'UK GDP (YoY)',
          impact: 'Medium',
          forecast: '1.2%',
          previous: '1.0%',
          actual: '1.3%',
          volatilityExpected: 'Medium',
          affectedPairs: ['GBPUSD', 'EURGBP', 'GBPJPY', 'GBPAUD'],
          tradingRecommendation: 'Positive surprise - consider GBP strength',
          source: 'Ultimate Economic Calendar (Demo)'
        }
      ];
    }
  }

  // Helper method to determine volatility level based on impact
  static getVolatilityLevel(impact) {
    const impactLower = (impact || '').toLowerCase();
    if (impactLower.includes('high') || impactLower.includes('3')) return 'Extreme';
    if (impactLower.includes('medium') || impactLower.includes('2')) return 'High';
    if (impactLower.includes('low') || impactLower.includes('1')) return 'Medium';
    return 'Low';
  }

  // Helper method to get affected currency pairs
  static getAffectedPairs(currency) {
    const currencyUpper = (currency || '').toUpperCase();
    const pairMap = {
      'USD': ['EURUSD', 'GBPUSD', 'USDJPY', 'USDCAD', 'AUDUSD', 'NZDUSD'],
      'EUR': ['EURUSD', 'EURGBP', 'EURJPY', 'EURCHF', 'EURAUD', 'EURNZD'],
      'GBP': ['GBPUSD', 'EURGBP', 'GBPJPY', 'GBPCHF', 'GBPAUD', 'GBPNZD'],
      'JPY': ['USDJPY', 'EURJPY', 'GBPJPY', 'AUDJPY', 'NZDJPY', 'CHFJPY'],
      'CHF': ['USDCHF', 'EURCHF', 'GBPCHF', 'AUDCHF', 'NZDCHF', 'CHFJPY'],
      'AUD': ['AUDUSD', 'EURAUD', 'GBPAUD', 'AUDJPY', 'AUDCHF', 'AUDNZD'],
      'CAD': ['USDCAD', 'EURCAD', 'GBPCAD', 'CADJPY', 'CADCHF', 'AUDCAD'],
      'NZD': ['NZDUSD', 'EURNZD', 'GBPNZD', 'NZDJPY', 'NZDCHF', 'AUDNZD']
    };
    return pairMap[currencyUpper] || [`${currencyUpper}USD`];
  }

  // Helper method to generate trading recommendations
  static getTradingRecommendation(event) {
    const { currency, impact, event: eventName } = event;
    const impactLower = (impact || '').toLowerCase();
    const eventLower = (eventName || '').toLowerCase();
    
    if (impactLower.includes('high') || impactLower.includes('3')) {
      if (eventLower.includes('rate') || eventLower.includes('interest')) {
        return `High-impact rate decision - expect major ${currency} volatility. Avoid trading 30min before/after.`;
      }
      if (eventLower.includes('nfp') || eventLower.includes('payroll')) {
        return `NFP release - extreme USD volatility expected. Wait for dust to settle before entering trades.`;
      }
      if (eventLower.includes('cpi') || eventLower.includes('inflation')) {
        return `Inflation data - potential central bank policy implications. Monitor ${currency} strength.`;
      }
      return `High-impact event - expect significant ${currency} movement. Trade with caution.`;
    }
    
    if (impactLower.includes('medium') || impactLower.includes('2')) {
      return `Medium-impact event - moderate ${currency} volatility expected. Good for scalping opportunities.`;
    }
    
    return `Low-impact event - minimal market effect expected. Safe to continue normal trading.`;
  }
}

/**
 * Forex News and Alerts Service
 * Provides forex news articles and alerts
 */
class ForexNewsService {
  static async getForexArticleDetails(requestId, articleId) {
    try {
      const response = await axios.get(`https://forex-news-alerts.p.rapidapi.com/api/v1/ForexArticleDetails/${requestId}/${articleId}`, {
        headers: {
          ...RAPIDAPI_HOST_HEADERS,
          'x-rapidapi-host': 'forex-news-alerts.p.rapidapi.com'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Forex News API Error:', error.message);
      throw new Error('Failed to fetch forex article details');
    }
  }

  static async getForexNewsList() {
    try {
      // This would need to be implemented based on the actual API endpoint for listing articles
      // The provided endpoint is for specific article details
      const response = await axios.get('https://forex-news-alerts.p.rapidapi.com/api/v1/ForexNews', {
        headers: {
          ...RAPIDAPI_HOST_HEADERS,
          'x-rapidapi-host': 'forex-news-alerts.p.rapidapi.com'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Forex News List API Error:', error.message);
      return []; // Return empty array on error to prevent app crashes
    }
  }
}

/**
 * Economic Data Service (Twelve Data)
 * Provides mutual funds and economic data
 */
class EconomicDataService {
  static async getMutualFundRatings(symbol) {
    try {
      const response = await axios.get('https://twelve-data1.p.rapidapi.com/mutual_funds/world/ratings', {
        params: { symbol },
        headers: {
          ...RAPIDAPI_HOST_HEADERS,
          'x-rapidapi-host': 'twelve-data1.p.rapidapi.com'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Economic Data API Error:', error.message);
      throw new Error('Failed to fetch mutual fund ratings');
    }
  }

  static async getEconomicIndicators(country = 'US') {
    try {
      // This would need the actual endpoint for economic indicators
      // Using a placeholder implementation
      const response = await axios.get(`https://twelve-data1.p.rapidapi.com/economic_indicators`, {
        params: { country },
        headers: {
          ...RAPIDAPI_HOST_HEADERS,
          'x-rapidapi-host': 'twelve-data1.p.rapidapi.com'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Economic Indicators API Error:', error.message);
      return {}; // Return empty object on error
    }
  }
}

/**
 * Binance Data Service
 * Provides cryptocurrency market data from Binance
 */
class BinanceDataService {
  static async get24hrTicker() {
    try {
      const response = await createApiRequest({
        method: 'GET',
        url: 'https://binance43.p.rapidapi.com/ticker/24hr',
        headers: {
          ...RAPIDAPI_HOST_HEADERS,
          'x-rapidapi-host': 'binance43.p.rapidapi.com'
        },
        timeout: 15000
      }, 'BINANCE');
      return response.data;
    } catch (error) {
      console.error('Binance 24hr Ticker API Error:', error.message);
      throw new Error('Failed to fetch 24hr ticker data');
    }
  }

  static async getExchangeInfo(symbol = 'ETHBTC') {
    try {
      const response = await axios.get('https://real-time-binance-data.p.rapidapi.com/exchangeInfo', {
        params: { symbol },
        headers: {
          ...RAPIDAPI_HOST_HEADERS,
          'x-rapidapi-host': 'real-time-binance-data.p.rapidapi.com'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Binance Exchange Info API Error:', error.message);
      throw new Error('Failed to fetch exchange info');
    }
  }

  static async getCryptoPrice(symbol) {
    try {
      const response = await axios.get(`https://real-time-binance-data.p.rapidapi.com/ticker/price`, {
        params: { symbol },
        headers: {
          ...RAPIDAPI_HOST_HEADERS,
          'x-rapidapi-host': 'real-time-binance-data.p.rapidapi.com'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Binance Price API Error:', error.message);
      return null;
    }
  }
}

/**
 * Unified Financial Data Service
 * Combines all services and provides unified interface
 */
class FinancialDataService {
  static async getMarketOverview() {
    try {
      const [cryptoData, economicCalendar] = await Promise.allSettled([
        BinanceDataService.get24hrTicker(),
        EconomicCalendarService.getEconomicCalendar()
      ]);

      return {
        crypto: cryptoData.status === 'fulfilled' ? cryptoData.value : [],
        economicEvents: economicCalendar.status === 'fulfilled' ? economicCalendar.value : [],
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Market Overview Error:', error.message);
      throw new Error('Failed to fetch market overview');
    }
  }

  static async getNewsAndCalendar(date = new Date().toISOString().split('T')[0]) {
    try {
      const tomorrow = new Date(date);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const toDate = tomorrow.toISOString().split('T')[0];

      const [economicCalendar, ultimateCalendar, forexNews] = await Promise.allSettled([
        EconomicCalendarService.getEconomicCalendar(),
        EconomicCalendarService.getUltimateEconomicCalendar(date, toDate),
        ForexNewsService.getForexNewsList()
      ]);

      return {
        economicCalendar: economicCalendar.status === 'fulfilled' ? economicCalendar.value : [],
        ultimateCalendar: ultimateCalendar.status === 'fulfilled' ? ultimateCalendar.value : [],
        forexNews: forexNews.status === 'fulfilled' ? forexNews.value : [],
        date,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('News and Calendar Error:', error.message);
      throw new Error('Failed to fetch news and calendar data');
    }
  }

  static async getCryptoMarketData(symbols = ['BTCUSDT', 'ETHUSDT', 'ADAUSDT']) {
    try {
      const [ticker24hr, exchangeInfo] = await Promise.allSettled([
        BinanceDataService.get24hrTicker(),
        Promise.all(symbols.map(symbol => BinanceDataService.getExchangeInfo(symbol)))
      ]);

      const tickerData = ticker24hr.status === 'fulfilled' ? ticker24hr.value : [];
      const exchangeData = exchangeInfo.status === 'fulfilled' ? exchangeInfo.value : [];

      // Filter ticker data for requested symbols
      const filteredTicker = Array.isArray(tickerData) 
        ? tickerData.filter(item => symbols.includes(item.symbol))
        : [];

      return {
        ticker24hr: filteredTicker,
        exchangeInfo: exchangeData,
        symbols,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Crypto Market Data Error:', error.message);
      throw new Error('Failed to fetch crypto market data');
    }
  }
}

/**
 * Free APIs - Better alternatives to RapidAPI
 */

// Alpha Vantage Free API (better than RapidAPI)
class AlphaVantageService {
  static async getOHLCV(symbol, interval = '5min') {
    try {
      const response = await axios.get('https://www.alphavantage.co/query', {
        params: {
          function: 'TIME_SERIES_INTRADAY',
          symbol,
          interval,
          apikey: 'demo'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Alpha Vantage OHLCV API Error:', error.message);
      throw error;
    }
  }
}

// Free Economic Calendar
class FreeEconomicService {
  static async getEconomicEvents() {
    try {
      const response = await axios.get('https://nfs.faireconomy.media/ff_calendar_thisweek.json');
      return response.data;
    } catch (error) {
      console.error('Free Economic API Error:', error.message);
      return [];
    }
  }
}

/**
 * Financial Modeling Prep Service for Live Economic Data
 * Using the provided Financial Modeling Prep API for real economic indicators
 */
class FinancialModelingPrepService {
  static async getEconomicIndicators() {
    try {
      console.log('🔗 Fetching live economic indicators from Financial Modeling Prep...');
      
      const indicators = ['GDP', 'realGDP', 'nominalPotentialGDP', 'realGDPPerCapita'];
      const results = [];
      
      for (const indicator of indicators) {
        try {
          const response = await axios.get('https://financialmodelingprep.com/api/v4/economic', {
            params: {
              name: indicator,
              apikey: FINANCIAL_MODELING_PREP_KEY
            },
            timeout: 10000
          });
          
          if (response.data && Array.isArray(response.data) && response.data.length > 0) {
            const latestData = response.data[0];
            results.push({
              id: `fmp-${indicator}`,
              time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
              currency: 'USD',
              event: `${indicator.toUpperCase()} Data Release`,
              impact: 'High',
              forecast: 'N/A',
              previous: results.length > 0 ? results[results.length - 1].actual : 'N/A',
              actual: latestData.value?.toFixed(2) || latestData.value,
              volatilityExpected: 'Medium',
              affectedPairs: ['EURUSD', 'GBPUSD', 'USDJPY', 'USDCAD'],
              tradingRecommendation: `Latest ${indicator} data: ${latestData.value} - Monitor USD strength`,
              source: 'Financial Modeling Prep (Live)',
              date: latestData.date
            });
          }
        } catch (indicatorError) {
          console.warn(`Failed to fetch ${indicator}:`, indicatorError.message);
        }
      }
      
      console.log('✅ Financial Modeling Prep returned:', results.length, 'economic indicators');
      return results;
    } catch (error) {
      console.error('❌ Financial Modeling Prep API Error:', error.message);
      return [];
    }
  }

  static async getEconomicCalendar() {
    try {
      console.log('🔗 Fetching economic calendar from Financial Modeling Prep...');
      
      const today = new Date().toISOString().split('T')[0];
      const response = await axios.get('https://financialmodelingprep.com/api/v3/economic_calendar', {
        params: {
          from: today,
          to: today,
          apikey: FINANCIAL_MODELING_PREP_KEY
        },
        timeout: 10000
      });
      
      if (response.data && Array.isArray(response.data)) {
        const events = response.data.slice(0, 10).map((event, index) => ({
          id: `fmp-cal-${index}`,
          time: event.time || new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
          currency: event.currency || event.country || 'USD',
          event: event.event || event.name || 'Economic Event',
          impact: this.mapImpactLevel(event.impact || event.importance),
          forecast: event.forecast || event.estimate || 'TBD',
          previous: event.previous || 'N/A',
          actual: event.actual || null,
          volatilityExpected: this.mapVolatilityLevel(event.impact || event.importance),
          affectedPairs: this.getAffectedPairs(event.currency || event.country),
          tradingRecommendation: this.getTradingRecommendation(event),
          source: 'Financial Modeling Prep Economic Calendar'
        }));
        
        console.log('✅ Economic Calendar returned:', events.length, 'events');
        return events;
      }
      
      return [];
    } catch (error) {
      console.error('❌ Financial Modeling Prep Calendar Error:', error.message);
      return [];
    }
  }

  static mapImpactLevel(impact) {
    if (!impact) return 'Medium';
    const impactStr = impact.toString().toLowerCase();
    if (impactStr.includes('high') || impactStr === '3') return 'High';
    if (impactStr.includes('low') || impactStr === '1') return 'Low';
    return 'Medium';
  }

  static mapVolatilityLevel(impact) {
    const impactLevel = this.mapImpactLevel(impact);
    switch (impactLevel) {
      case 'High': return 'High';
      case 'Low': return 'Low';
      default: return 'Medium';
    }
  }

  static getAffectedPairs(currency) {
    const currencyUpper = (currency || 'USD').toUpperCase();
    const pairMap = {
      'USD': ['EURUSD', 'GBPUSD', 'USDJPY', 'USDCAD'],
      'EUR': ['EURUSD', 'EURGBP', 'EURJPY'],
      'GBP': ['GBPUSD', 'EURGBP', 'GBPJPY'],
      'JPY': ['USDJPY', 'EURJPY', 'GBPJPY'],
      'CAD': ['USDCAD', 'EURCAD'],
      'AUD': ['AUDUSD', 'EURAUD'],
      'CHF': ['USDCHF', 'EURCHF'],
      'NZD': ['NZDUSD', 'EURNZD']
    };
    return pairMap[currencyUpper] || ['EURUSD'];
  }

  static getTradingRecommendation(event) {
    const impact = this.mapImpactLevel(event.impact || event.importance);
    const eventName = (event.event || event.name || '').toLowerCase();
    
    if (impact === 'High') {
      if (eventName.includes('gdp')) {
        return 'GDP release - major currency impact expected. Monitor for trend changes.';
      }
      if (eventName.includes('employment') || eventName.includes('job')) {
        return 'Employment data - significant market reaction likely. Trade with caution.';
      }
      if (eventName.includes('inflation') || eventName.includes('cpi')) {
        return 'Inflation data - potential central bank policy implications.';
      }
      return 'High-impact economic event - expect significant volatility.';
    }
    
    if (impact === 'Medium') {
      return 'Moderate market impact expected - good for scalping opportunities.';
    }
    
    return 'Low impact event - minimal market effect expected.';
  }
}

/**
 * NewsAPI Service for Live Financial News
 * Using the provided NewsAPI key for real-time financial news
 */
class NewsAPIService {
  static async getFinancialNews(query = 'financial markets OR forex OR economic data', from = null, sortBy = 'popularity') {
    try {
      console.log('🔗 Fetching live financial news from NewsAPI...');
      
      const fromDate = from || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      const response = await axios.get('https://newsapi.org/v2/everything', {
        params: {
          q: query,
          from: fromDate,
          sortBy: sortBy,
          language: 'en',
          apiKey: NEWSAPI_KEY
        },
        timeout: 10000
      });
      
      console.log('✅ NewsAPI returned:', response.data.articles?.length || 0, 'articles');
      
      // Transform articles for our financial news format
      const articles = (response.data.articles || []).slice(0, 20).map((article, index) => ({
        id: `newsapi-${index}`,
        title: article.title,
        description: article.description,
        content: article.content,
        url: article.url,
        urlToImage: article.urlToImage,
        publishedAt: article.publishedAt,
        source: {
          name: article.source.name,
          url: article.source.url
        },
        impact: this.analyzeNewsImpact(article.title + ' ' + article.description),
        relevantPairs: this.extractRelevantPairs(article.title + ' ' + article.description),
        sentiment: this.analyzeSentiment(article.title + ' ' + article.description)
      }));
      
      return articles;
    } catch (error) {
      console.error('❌ NewsAPI Error:', error.message);
      if (error.response) {
        console.log('📊 NewsAPI Response Status:', error.response.status);
        console.log('📝 NewsAPI Response Data:', error.response.data);
      }
      return [];
    }
  }
  
  static async getEconomicNews() {
    return this.getFinancialNews('economic data OR GDP OR inflation OR central bank OR interest rates OR employment');
  }
  
  static async getForexNews() {
    return this.getFinancialNews('forex OR currency OR USD OR EUR OR GBP OR JPY OR exchange rate');
  }
  
  static async getCryptoNews() {
    return this.getFinancialNews('bitcoin OR cryptocurrency OR crypto OR blockchain OR ethereum');
  }
  
  static analyzeNewsImpact(text) {
    const highImpactTerms = ['central bank', 'interest rate', 'inflation', 'gdp', 'employment', 'fed', 'ecb', 'boe'];
    const mediumImpactTerms = ['economic data', 'trade', 'policy', 'market', 'growth'];
    
    const textLower = text.toLowerCase();
    
    if (highImpactTerms.some(term => textLower.includes(term))) {
      return 'High';
    } else if (mediumImpactTerms.some(term => textLower.includes(term))) {
      return 'Medium';
    }
    return 'Low';
  }
  
  static extractRelevantPairs(text) {
    const pairs = [];
    const textUpper = text.toUpperCase();
    
    if (textUpper.includes('USD') || textUpper.includes('DOLLAR')) {
      pairs.push('EURUSD', 'GBPUSD', 'USDJPY');
    }
    if (textUpper.includes('EUR') || textUpper.includes('EURO')) {
      pairs.push('EURUSD', 'EURGBP', 'EURJPY');
    }
    if (textUpper.includes('GBP') || textUpper.includes('POUND')) {
      pairs.push('GBPUSD', 'EURGBP', 'GBPJPY');
    }
    if (textUpper.includes('JPY') || textUpper.includes('YEN')) {
      pairs.push('USDJPY', 'EURJPY', 'GBPJPY');
    }
    
    return pairs.length > 0 ? pairs : ['EURUSD'];
  }
  
  static analyzeSentiment(text) {
    const positiveTerms = ['growth', 'increase', 'positive', 'strong', 'bullish', 'gains'];
    const negativeTerms = ['decline', 'decrease', 'negative', 'weak', 'bearish', 'losses'];
    
    const textLower = text.toLowerCase();
    const positiveCount = positiveTerms.filter(term => textLower.includes(term)).length;
    const negativeCount = negativeTerms.filter(term => textLower.includes(term)).length;
    
    if (positiveCount > negativeCount) return 'Positive';
    if (negativeCount > positiveCount) return 'Negative';
    return 'Neutral';
  }
}

// CoinGecko Free Crypto API
class FreeCryptoService {
  static async getCryptoList() {
    try {
      const response = await axios.get('https://api.coingecko.com/api/v3/coins/markets', {
        params: {
          vs_currency: 'usd',
          order: 'market_cap_desc',
          per_page: 20,
          page: 1
        }
      });
      return response.data;
    } catch (error) {
      console.error('CoinGecko API Error:', error.message);
      throw error;
    }
  }

  static async getOHLCV(id, days = 1) {
    try {
      const response = await axios.get(`https://api.coingecko.com/api/v3/coins/${id}/ohlc`, {
        params: {
          vs_currency: 'usd',
          days
        }
      });
      return response.data;
    } catch (error) {
      console.error('CoinGecko OHLCV API Error:', error.message);
      throw error;
    }
  }
}

// Yahoo Finance Free API (most reliable)
class YahooFinanceService {
  static async getForexData(pair = 'EURUSD=X') {
    try {
      const response = await axios.get(`https://query1.finance.yahoo.com/v8/finance/chart/${pair}`, {
        params: {
          interval: '5m',
          range: '1d'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Yahoo Finance Forex API Error:', error.message);
      throw error;
    }
  }
}

module.exports = {
  EconomicCalendarService,
  ForexNewsService,
  EconomicDataService,
  BinanceDataService,
  FinancialDataService,
  AlphaVantageService,
  FreeEconomicService,
  FreeCryptoService,
  YahooFinanceService,
  NewsAPIService,
  FinancialModelingPrepService
};
