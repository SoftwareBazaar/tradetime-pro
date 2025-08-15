# Financial APIs Integration Examples

## Overview

This document provides comprehensive examples of how to use the integrated financial APIs in your Trader Time Pro application.

## API Endpoints Summary

### Economic Calendar APIs
- `GET /api/news/economic-calendar` - Forex economic calendar
- `GET /api/news/ultimate-calendar` - Enhanced economic calendar with TradingView integration
- `GET /api/news/comprehensive` - Combined news and calendar data

### Forex News APIs
- `GET /api/news/forex-news` - Forex news articles
- `GET /api/news/forex-article/:requestId/:articleId` - Specific forex article details

### Cryptocurrency APIs
- `GET /api/market/crypto/24hr` - 24-hour ticker data for all cryptocurrencies
- `GET /api/market/crypto/exchange-info` - Exchange information for specific symbols
- `GET /api/market/crypto/price` - Real-time price for specific cryptocurrency
- `GET /api/market/crypto/market-data` - Comprehensive crypto market data

### Economic Data APIs
- `GET /api/market/mutual-funds/ratings` - Mutual fund ratings and data
- `GET /api/market/overview` - Complete market overview

### System APIs
- `GET /health` - API health status
- `GET /metrics` - API performance metrics

## Frontend Usage Examples

### React Component Examples

#### 1. Economic Calendar Component

```tsx
import React, { useState, useEffect } from 'react';
import { FinancialDataService } from '../services/financialDataService';

const EconomicCalendar: React.FC = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCalendarData = async () => {
      try {
        setLoading(true);
        const calendarEvents = await FinancialDataService.getEconomicCalendar();
        setEvents(calendarEvents);
        setError(null);
      } catch (err) {
        setError('Failed to fetch economic calendar');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCalendarData();
  }, []);

  if (loading) return <div>Loading economic calendar...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="economic-calendar">
      <h2>Economic Calendar</h2>
      {events.map((event) => (
        <div key={event.id} className="event-item">
          <div className="event-time">{new Date(event.time).toLocaleString()}</div>
          <div className="event-currency">{event.currency}</div>
          <div className="event-name">{event.event}</div>
          <div className="event-impact">{event.impact}</div>
        </div>
      ))}
    </div>
  );
};
```

#### 2. Cryptocurrency Dashboard Component

```tsx
import React, { useState, useEffect } from 'react';
import { FinancialDataService } from '../services/financialDataService';

const CryptoDashboard: React.FC = () => {
  const [cryptoData, setCryptoData] = useState<any>(null);
  const [selectedSymbols, setSelectedSymbols] = useState(['BTCUSDT', 'ETHUSDT', 'ADAUSDT']);

  useEffect(() => {
    const fetchCryptoData = async () => {
      try {
        const data = await FinancialDataService.getCryptoMarketData(selectedSymbols);
        setCryptoData(data);
      } catch (error) {
        console.error('Failed to fetch crypto data:', error);
      }
    };

    fetchCryptoData();
    const interval = setInterval(fetchCryptoData, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, [selectedSymbols]);

  return (
    <div className="crypto-dashboard">
      <h2>Cryptocurrency Dashboard</h2>
      {cryptoData?.ticker24hr.map((ticker: any) => (
        <div key={ticker.symbol} className="crypto-item">
          <h3>{ticker.symbol}</h3>
          <p>Price: ${parseFloat(ticker.lastPrice).toFixed(2)}</p>
          <p>24h Change: {parseFloat(ticker.priceChangePercent).toFixed(2)}%</p>
          <p>Volume: {parseFloat(ticker.volume).toLocaleString()}</p>
        </div>
      ))}
    </div>
  );
};
```

#### 3. Market Overview Component

```tsx
import React, { useState, useEffect } from 'react';
import { FinancialDataService } from '../services/financialDataService';

const MarketOverview: React.FC = () => {
  const [overview, setOverview] = useState<any>(null);
  const [lastUpdate, setLastUpdate] = useState<string>('');

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const data = await FinancialDataService.getMarketOverview();
        setOverview(data);
        setLastUpdate(new Date().toLocaleTimeString());
      } catch (error) {
        console.error('Failed to fetch market overview:', error);
      }
    };

    fetchOverview();
    const interval = setInterval(fetchOverview, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="market-overview">
      <h2>Market Overview</h2>
      <p>Last updated: {lastUpdate}</p>
      
      <div className="crypto-section">
        <h3>Top Cryptocurrencies</h3>
        {overview?.crypto.slice(0, 5).map((crypto: any) => (
          <div key={crypto.symbol} className="crypto-summary">
            <span>{crypto.symbol}: ${parseFloat(crypto.lastPrice).toFixed(2)}</span>
            <span className={parseFloat(crypto.priceChangePercent) >= 0 ? 'positive' : 'negative'}>
              {parseFloat(crypto.priceChangePercent).toFixed(2)}%
            </span>
          </div>
        ))}
      </div>

      <div className="economic-events">
        <h3>Upcoming Economic Events</h3>
        {overview?.economicEvents.slice(0, 3).map((event: any) => (
          <div key={event.id} className="event-summary">
            <span>{event.currency}</span>
            <span>{event.event}</span>
            <span>{event.impact}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
```

### Custom Hooks Examples

#### 1. useEconomicCalendar Hook

```tsx
import { useState, useEffect } from 'react';
import { FinancialDataService } from '../services/financialDataService';

export const useEconomicCalendar = (dateRange?: { from: string; to: string }) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        let calendarData;
        
        if (dateRange) {
          calendarData = await FinancialDataService.getUltimateEconomicCalendar(
            dateRange.from, 
            dateRange.to
          );
        } else {
          calendarData = await FinancialDataService.getEconomicCalendar();
        }
        
        setEvents(calendarData);
        setError(null);
      } catch (err) {
        setError('Failed to fetch economic calendar');
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [dateRange]);

  return { events, loading, error };
};
```

#### 2. useCryptoData Hook

```tsx
import { useState, useEffect } from 'react';
import { FinancialDataService } from '../services/financialDataService';

export const useCryptoData = (symbols: string[], autoRefresh = true) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const cryptoData = await FinancialDataService.getCryptoMarketData(symbols);
        setData(cryptoData);
        setError(null);
      } catch (err) {
        setError('Failed to fetch crypto data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    if (autoRefresh) {
      const interval = setInterval(fetchData, 30000);
      return () => clearInterval(interval);
    }
  }, [symbols, autoRefresh]);

  return { data, loading, error };
};
```

## Backend API Examples

### Direct API Testing with curl

#### 1. Test Economic Calendar
```bash
curl -X GET "http://localhost:4000/api/news/economic-calendar?includeVolatilities=HIGH"
```

#### 2. Test Crypto 24hr Ticker
```bash
curl -X GET "http://localhost:4000/api/market/crypto/24hr"
```

#### 3. Test Specific Crypto Price
```bash
curl -X GET "http://localhost:4000/api/market/crypto/price?symbol=BTCUSDT"
```

#### 4. Test Market Overview
```bash
curl -X GET "http://localhost:4000/api/market/overview"
```

#### 5. Test Ultimate Economic Calendar
```bash
curl -X GET "http://localhost:4000/api/news/ultimate-calendar?from=2024-01-01&to=2024-01-07&countries=US,DE"
```

### Node.js Backend Examples

#### Express Route with Error Handling
```javascript
const express = require('express');
const { FinancialDataService } = require('../services/financialApis');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

router.get('/custom-dashboard', asyncHandler(async (req, res) => {
  const { symbols, includeNews } = req.query;
  
  // Parse symbols or use defaults
  const cryptoSymbols = symbols ? symbols.split(',') : ['BTCUSDT', 'ETHUSDT'];
  
  // Fetch data in parallel
  const [cryptoData, economicEvents, forexNews] = await Promise.allSettled([
    FinancialDataService.getCryptoMarketData(cryptoSymbols),
    FinancialDataService.getMarketOverview(),
    includeNews === 'true' ? FinancialDataService.getNewsAndCalendar() : null
  ]);

  const response = {
    crypto: cryptoData.status === 'fulfilled' ? cryptoData.value : null,
    economic: economicEvents.status === 'fulfilled' ? economicEvents.value : null,
    news: forexNews.status === 'fulfilled' ? forexNews.value : null,
    timestamp: new Date().toISOString(),
    errors: [cryptoData, economicEvents, forexNews]
      .filter(result => result.status === 'rejected')
      .map(result => result.reason?.message)
  };

  res.json(response);
}));
```

## Error Handling Examples

### Frontend Error Handling

```tsx
const [data, setData] = useState(null);
const [error, setError] = useState(null);
const [retryCount, setRetryCount] = useState(0);

const fetchWithRetry = async (maxRetries = 3) => {
  try {
    const result = await FinancialDataService.getMarketOverview();
    setData(result);
    setError(null);
    setRetryCount(0);
  } catch (err) {
    if (retryCount < maxRetries) {
      setTimeout(() => {
        setRetryCount(prev => prev + 1);
        fetchWithRetry(maxRetries);
      }, 1000 * Math.pow(2, retryCount)); // Exponential backoff
    } else {
      setError('Failed to fetch data after multiple attempts');
    }
  }
};
```

### Backend Circuit Breaker Usage

The integrated services automatically handle:
- Circuit breaker patterns for failing APIs
- Exponential backoff retry logic
- Rate limiting to prevent API quota exhaustion
- Comprehensive error logging

## Performance Monitoring

### Health Check
```bash
curl http://localhost:4000/health
```

### Metrics
```bash
curl http://localhost:4000/metrics
```

## Best Practices

1. **Caching**: Implement client-side caching for frequently accessed data
2. **Error Boundaries**: Use React error boundaries for graceful error handling
3. **Loading States**: Always show loading indicators for better UX
4. **Rate Limiting**: Respect API rate limits and implement client-side throttling
5. **Fallbacks**: Provide fallback data when APIs are unavailable
6. **Monitoring**: Monitor API usage and performance metrics

## Security Considerations

1. Store API keys in environment variables
2. Use HTTPS for all API communications
3. Implement request validation
4. Monitor for unusual API usage patterns
5. Rotate API keys regularly

This integration provides a robust foundation for building advanced financial trading applications with real-time data, economic insights, and comprehensive market coverage.
