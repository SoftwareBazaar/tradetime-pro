# Configuration Guide for Trader Time Pro

## Environment Variables Setup

To use all the integrated financial APIs, you need to set up the following environment variables. Create a `.env` file in your project root with these variables:

### Required API Keys

#### RapidAPI (Primary API Service)
```
RAPIDAPI_KEY=7c28ea93demshd4e5b87c4f7c7edp17d503jsnc079015d83d8
```

#### Trading Economics (Economic Calendar)
```
TRADINGECONOMICS_KEY=your_trading_economics_api_key
REACT_APP_TRADINGECONOMICS_KEY=your_trading_economics_api_key
```

#### Twelve Data (Market Data)
```
TWELVEDATA_KEY=your_twelve_data_api_key
REACT_APP_TWELVEDATA_KEY=your_twelve_data_api_key
```

#### Server Configuration
```
API_PORT=4000
```

### API Endpoints Integrated

1. **Economic Calendar API**
   - Endpoint: `https://forex-api2.p.rapidapi.com/economic-calendar`
   - Purpose: Provides economic events and calendar data
   - Frontend Route: `/api/news/economic-calendar`

2. **Ultimate Economic Calendar**
   - Endpoint: `https://ultimate-economic-calendar.p.rapidapi.com/economic-events/tradingview`
   - Purpose: Enhanced economic calendar with TradingView integration
   - Frontend Route: `/api/news/ultimate-calendar`

3. **Forex News Alerts**
   - Endpoint: `https://forex-news-alerts.p.rapidapi.com/api/v1/ForexArticleDetails`
   - Purpose: Forex news articles and alerts
   - Frontend Route: `/api/news/forex-news`

4. **Economic Data (Twelve Data)**
   - Endpoint: `https://twelve-data1.p.rapidapi.com/mutual_funds/world/ratings`
   - Purpose: Mutual funds and economic indicators
   - Frontend Route: `/api/market/mutual-funds/ratings`

5. **Binance Cryptocurrency Data**
   - Endpoints: 
     - `https://binance43.p.rapidapi.com/ticker/24hr`
     - `https://real-time-binance-data.p.rapidapi.com/exchangeInfo`
   - Purpose: Real-time cryptocurrency market data
   - Frontend Routes: 
     - `/api/market/crypto/24hr`
     - `/api/market/crypto/exchange-info`
     - `/api/market/crypto/price`

### Usage Examples

#### Frontend Service Usage
```typescript
import { FinancialDataService } from '../services/financialDataService';

// Get economic calendar
const events = await FinancialDataService.getEconomicCalendar();

// Get crypto market data
const cryptoData = await FinancialDataService.getCrypto24hrTicker();

// Get comprehensive market overview
const overview = await FinancialDataService.getMarketOverview();
```

#### API Routes Available

- `GET /api/news/economic-calendar` - Economic calendar events
- `GET /api/news/ultimate-calendar` - Enhanced economic calendar
- `GET /api/news/forex-news` - Forex news articles
- `GET /api/news/comprehensive` - Combined news and calendar data
- `GET /api/market/crypto/24hr` - 24-hour crypto ticker
- `GET /api/market/crypto/exchange-info` - Crypto exchange information
- `GET /api/market/crypto/price` - Real-time crypto prices
- `GET /api/market/crypto/market-data` - Comprehensive crypto data
- `GET /api/market/mutual-funds/ratings` - Mutual fund ratings
- `GET /api/market/overview` - Complete market overview

### Rate Limiting and Error Handling

The integrated APIs include:
- Comprehensive error handling with fallbacks
- Graceful degradation when APIs are unavailable
- Structured error logging
- Rate limiting considerations for RapidAPI

### Security Notes

1. Store sensitive API keys in environment variables
2. Use different keys for development and production
3. Monitor API usage to avoid rate limits
4. Consider implementing caching for frequently accessed data

### Setup Instructions

1. Copy the environment variables to your `.env` file
2. Replace placeholder keys with your actual API keys
3. Restart your development server
4. Test the endpoints using the provided frontend services

### Testing the Integration

After setup, you can test the integration by:

1. Starting the server: `npm run dev`
2. Accessing the API endpoints directly
3. Using the frontend services in your React components
4. Checking the browser console for any errors

The integration provides a comprehensive financial data solution with real-time market data, economic calendars, news feeds, and cryptocurrency information.
