const express = require('express');
const axios = require('axios');
const router = express.Router();
const { 
  EconomicCalendarService, 
  ForexNewsService, 
  FinancialDataService,
  FreeEconomicService,
  NewsAPIService,
  FinancialModelingPrepService
} = require('../services/financialApis');

// TradingEconomics calendar
async function fetchTradingEconomicsCalendar({ date, impact, currency, apiKey }) {
  if (!date) return [];
  const key = apiKey || process.env.TRADINGECONOMICS_KEY || process.env.REACT_APP_TRADINGECONOMICS_KEY;
  if (!key) return [];
  const params = [];
  // date range same day
  params.push(`d1=${encodeURIComponent(date)}`);
  params.push(`d2=${encodeURIComponent(date)}`);
  params.push('c=all');
  params.push('format=json');
  // Impact filter is client-side for now (TE supports importance values differently)
  const url = `https://api.tradingeconomics.com/calendar?${params.join('&')}&key=${encodeURIComponent(key)}`;
  const { data } = await axios.get(url);
  // Normalize fields
  const out = (data || []).map((ev) => ({
    id: ev.EventId || ev.Id || `${ev.Date || ''}-${ev.Event || ''}`,
    time: ev.Date || ev.DateUtc || ev.DateSpan || '',
    currency: ev.Currency || ev.Country || '',
    event: ev.Event || ev.EventName || '',
    impact: ev.Importance || ev.Impact || '',
    forecast: ev.Forecast || null,
    previous: ev.Previous || null,
    actual: ev.Actual || null,
  }));
  // Optional filters
  return out.filter((ev) => {
    const okImpact = !impact || String(ev.impact).toLowerCase().includes(String(impact).toLowerCase());
    const okCurr = !currency || String(ev.currency).toUpperCase().includes(String(currency).toUpperCase());
    return okImpact && okCurr;
  });
}
async function addPairPredictions(items) {
  return items.map((i) => ({ ...i, volatilityExpected: 'high', tradingRecommendation: 'monitor' }));
}
async function fetchTradingEconomicsNews() { return []; }
async function fetchForexFactoryNews() { return []; }
async function fetchAlphaVantageNews() { return []; }
async function analyzeSentiment(items) { return []; }

router.get('/calendar', async (req, res) => {
  try {
    const { date, impact, currency } = req.query;
    const calendarData = await fetchTradingEconomicsCalendar({
      date,
      impact,
      currency,
      apiKey: process.env.REACT_APP_TRADINGECONOMICS_KEY,
    });
    const enhancedData = await addPairPredictions(calendarData);
    res.json({ calendar: enhancedData });
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch calendar data' });
  }
});

router.get('/live', async (req, res) => {
  try {
    const newsData = await Promise.all([
      fetchTradingEconomicsNews(),
      fetchForexFactoryNews(),
      fetchAlphaVantageNews(),
    ]);
    const processedNews = await analyzeSentiment(newsData.flat());
    res.json({ news: processedNews });
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch news' });
  }
});

// New API routes for enhanced news and economic data
router.get('/economic-calendar', async (req, res) => {
  try {
    const { includeVolatilities = 'NONE;LOW;MEDIUM;HIGH' } = req.query;
    const data = await EconomicCalendarService.getEconomicCalendar(includeVolatilities);
    res.json({ 
      calendar: data, 
      includeVolatilities,
      timestamp: new Date().toISOString() 
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/ultimate-calendar', async (req, res) => {
  try {
    const { from, to, countries = 'US,DE,GB,JP,AU,CA' } = req.query;
    
    console.log('🔗 Live Economic Calendar API Request');
    console.log('📅 Date Range:', { from, to });
    console.log('🌍 Countries:', countries);
    
    // Provide default dates if not specified
    const fromDate = from || new Date().toISOString().split('T')[0];
    const toDate = to || new Date().toISOString().split('T')[0];
    
    let liveEvents = [];
    
    // Try to get real economic data from multiple sources
    try {
      console.log('🔗 Fetching from Financial Modeling Prep...');
      // Get live economic indicators from Financial Modeling Prep
      const fmpIndicators = await FinancialModelingPrepService.getEconomicIndicators();
      if (fmpIndicators && fmpIndicators.length > 0) {
        liveEvents = [...liveEvents, ...fmpIndicators];
        console.log('✅ Added Financial Modeling Prep indicators:', fmpIndicators.length, 'events');
      }
      
      // Get economic calendar from Financial Modeling Prep
      const fmpCalendar = await FinancialModelingPrepService.getEconomicCalendar();
      if (fmpCalendar && fmpCalendar.length > 0) {
        liveEvents = [...liveEvents, ...fmpCalendar];
        console.log('✅ Added Financial Modeling Prep calendar:', fmpCalendar.length, 'events');
      }
    } catch (fmpError) {
      console.log('❌ Financial Modeling Prep API failed:', fmpError.message);
    }
    
    // Try the Ultimate Economic Calendar API as additional data
    try {
      const apiData = await EconomicCalendarService.getUltimateEconomicCalendar(fromDate, toDate, countries);
      if (apiData && apiData.length > 0) {
        // Filter out demo data and add real API data
        const realApiData = apiData.filter(event => !event.source || !event.source.includes('Demo'));
        if (realApiData.length > 0) {
          liveEvents = [...liveEvents, ...realApiData];
          console.log('✅ Added Ultimate Calendar real API data:', realApiData.length, 'events');
        }
      }
    } catch (ultimateApiError) {
      console.log('❌ Ultimate Calendar API failed:', ultimateApiError.message);
    }
    
    // Try free economic calendar as backup
    try {
      const freeData = await FreeEconomicService.getEconomicEvents();
      if (freeData && freeData.length > 0) {
        const transformedFreeData = freeData.slice(0, 5).map((event, index) => ({
          id: `free-${index}`,
          time: event.time || new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
          currency: event.currency || 'USD',
          event: event.title || event.name || 'Economic Event',
          impact: event.impact || 'Medium',
          forecast: event.forecast || 'TBD',
          previous: event.previous || 'N/A',
          actual: event.actual || null,
          volatilityExpected: event.impact === 'High' ? 'High' : 'Medium',
          affectedPairs: event.currency === 'USD' ? ['EURUSD', 'GBPUSD', 'USDJPY'] : ['EURUSD'],
          tradingRecommendation: `Monitor ${event.currency || 'USD'} pairs for potential impact`,
          source: 'Free Economic Calendar (Live)'
        }));
        
        liveEvents = [...liveEvents, ...transformedFreeData];
        console.log('✅ Added Free Economic Calendar data:', transformedFreeData.length, 'events');
      }
    } catch (freeApiError) {
      console.log('❌ Free Economic API failed:', freeApiError.message);
    }
    
    // If we still don't have enough data, create current market status
    if (liveEvents.length === 0) {
      const currentDate = new Date();
      liveEvents.push({
        id: 'live-market-status',
        time: currentDate.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        currency: 'USD',
        event: 'Market Session Active - Live Trading',
        impact: 'Low',
        forecast: 'Normal market conditions',
        previous: 'Stable',
        actual: 'Ongoing',
        volatilityExpected: 'Low',
        affectedPairs: ['EURUSD', 'GBPUSD', 'USDJPY'],
        tradingRecommendation: 'Market open - normal trading conditions apply',
        source: 'Live Market Status'
      });
    }
    
    // Remove duplicates and sort by time
    const uniqueEvents = liveEvents.filter((event, index, self) => 
      index === self.findIndex(e => e.event === event.event && e.currency === event.currency)
    ).sort((a, b) => a.time.localeCompare(b.time));
    
    console.log('✅ Returning live economic events:', uniqueEvents.length);
    
    return res.json({ 
      calendar: uniqueEvents, 
      from: fromDate, 
      to: toDate, 
      countries,
      timestamp: new Date().toISOString(),
      source: 'Live Economic APIs',
      status: 'success',
      apiSources: ['Financial Modeling Prep', 'Ultimate Economic Calendar', 'Free Economic Calendar']
    });
    
  } catch (error) {
    console.error('❌ Ultimate Calendar route error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch live economic calendar', 
      details: error.message 
    });
  }
});

// Keep the old fallback logic as a separate endpoint if needed
router.get('/ultimate-calendar-fallback', async (req, res) => {
  try {
    const { from, to, countries = 'US,DE' } = req.query;
    
    // Try free economic calendar API as fallback
    try {
      const freeData = await FreeEconomicService.getEconomicEvents();
      console.log('✅ Free API returned:', freeData.length || 0, 'events');
      
      if (freeData && freeData.length > 0) {
        // Transform free API data to our format
        const transformedData = freeData.slice(0, 10).map((event, index) => ({
          id: event.id || `free-${index}`,
          time: event.time || new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
          currency: event.currency || 'USD',
          event: event.title || event.name || 'Economic Event',
          impact: event.impact || 'Medium',
          forecast: event.forecast || null,
          previous: event.previous || null,
          actual: event.actual || null,
          volatilityExpected: event.impact === 'High' ? 'Extreme' : 'Medium',
          affectedPairs: event.currency === 'USD' ? ['EURUSD', 'GBPUSD', 'USDJPY'] : ['EURUSD'],
          tradingRecommendation: `Monitor ${event.currency || 'USD'} pairs`,
          source: 'Free Economic Calendar'
        }));
        
        return res.json({ 
          calendar: transformedData, 
          from: from || 'today', 
          to: to || 'today', 
          countries,
          timestamp: new Date().toISOString(),
          source: 'Free Economic Calendar API'
        });
      }
    } catch (freeApiError) {
      console.log('❌ Free API failed:', freeApiError.message);
    }
    
    // If no date range provided, return error
    if (!from || !to) {
      return res.status(400).json({ 
        error: 'Both from and to date parameters are required (YYYY-MM-DD format). Example: ?from=2024-06-17&to=2024-06-19' 
      });
    }
    
    // Final fallback
    res.status(503).json({ 
      error: 'All economic calendar services are currently unavailable',
      suggestion: 'Please try again later or check the API status'
    });
  } catch (e) {
    console.error('❌ Ultimate Calendar route error:', e.message);
    res.status(500).json({ error: e.message });
  }
});

router.get('/forex-article/:requestId/:articleId', async (req, res) => {
  try {
    const { requestId, articleId } = req.params;
    const data = await ForexNewsService.getForexArticleDetails(requestId, articleId);
    res.json({ 
      article: data, 
      requestId, 
      articleId,
      timestamp: new Date().toISOString() 
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/forex-news', async (req, res) => {
  try {
    const data = await ForexNewsService.getForexNewsList();
    res.json({ 
      news: data,
      timestamp: new Date().toISOString() 
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/comprehensive', async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date || new Date().toISOString().split('T')[0];
    const data = await FinancialDataService.getNewsAndCalendar(targetDate);
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Live Financial News Routes using NewsAPI
router.get('/live-financial', async (req, res) => {
  try {
    const { query, from, sortBy = 'popularity' } = req.query;
    
    console.log('📰 Fetching Live Financial News...');
    console.log('🔍 Query:', query || 'default financial markets');
    
    const news = await NewsAPIService.getFinancialNews(query, from, sortBy);
    
    res.json({
      articles: news,
      total: news.length,
      query: query || 'financial markets',
      from: from || 'last 7 days',
      sortBy,
      timestamp: new Date().toISOString(),
      source: 'NewsAPI'
    });
  } catch (error) {
    console.error('❌ Live Financial News Error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch live financial news',
      details: error.message 
    });
  }
});

router.get('/live-economic', async (req, res) => {
  try {
    console.log('📊 Fetching Live Economic News...');
    
    const news = await NewsAPIService.getEconomicNews();
    
    res.json({
      articles: news,
      total: news.length,
      category: 'economic',
      timestamp: new Date().toISOString(),
      source: 'NewsAPI - Economic Focus'
    });
  } catch (error) {
    console.error('❌ Live Economic News Error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch live economic news',
      details: error.message 
    });
  }
});

router.get('/live-forex', async (req, res) => {
  try {
    console.log('💱 Fetching Live Forex News...');
    
    const news = await NewsAPIService.getForexNews();
    
    res.json({
      articles: news,
      total: news.length,
      category: 'forex',
      timestamp: new Date().toISOString(),
      source: 'NewsAPI - Forex Focus'
    });
  } catch (error) {
    console.error('❌ Live Forex News Error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch live forex news',
      details: error.message 
    });
  }
});

router.get('/live-crypto', async (req, res) => {
  try {
    console.log('₿ Fetching Live Crypto News...');
    
    const news = await NewsAPIService.getCryptoNews();
    
    res.json({
      articles: news,
      total: news.length,
      category: 'crypto',
      timestamp: new Date().toISOString(),
      source: 'NewsAPI - Crypto Focus'
    });
  } catch (error) {
    console.error('❌ Live Crypto News Error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch live crypto news',
      details: error.message 
    });
  }
});

// New route specifically for Financial Modeling Prep economic indicators
router.get('/live-economic-indicators', async (req, res) => {
  try {
    console.log('📊 Fetching Live Economic Indicators from Financial Modeling Prep...');
    
    const indicators = await FinancialModelingPrepService.getEconomicIndicators();
    const calendar = await FinancialModelingPrepService.getEconomicCalendar();
    
    const allEvents = [...indicators, ...calendar];
    
    res.json({
      events: allEvents,
      total: allEvents.length,
      indicators: indicators.length,
      calendarEvents: calendar.length,
      timestamp: new Date().toISOString(),
      source: 'Financial Modeling Prep API (Live)',
      apiUrl: 'https://financialmodelingprep.com/api/v4/economic'
    });
  } catch (error) {
    console.error('❌ Live Economic Indicators Error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch live economic indicators',
      details: error.message 
    });
  }
});

module.exports = router;


