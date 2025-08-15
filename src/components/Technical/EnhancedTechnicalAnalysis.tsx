import React, { useState, useEffect, useRef } from 'react';
import { TrendingUp, TrendingDown, BarChart3, Settings, RefreshCw } from 'lucide-react';

interface OHLCV {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface TechnicalIndicator {
  name: string;
  value: number;
  signal: 'BUY' | 'SELL' | 'NEUTRAL';
  description: string;
}

interface PriceLevel {
  price: number;
  type: 'support' | 'resistance';
  strength: number;
  touches: number;
}

const EnhancedTechnicalAnalysis: React.FC = () => {
  const [selectedSymbol, setSelectedSymbol] = useState('EURUSD');
  const [timeframe, setTimeframe] = useState('4H');
  const [ohlcvData, setOhlcvData] = useState<OHLCV[]>([]);
  const [indicators, setIndicators] = useState<TechnicalIndicator[]>([]);
  const [priceLevels, setPriceLevels] = useState<PriceLevel[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showIndicators, setShowIndicators] = useState(true);
  const [chartType, setChartType] = useState<'candlestick' | 'line' | 'area'>('candlestick');
  
  const chartRef = useRef<HTMLCanvasElement>(null);

  const symbols = [
    'EURUSD', 'GBPUSD', 'USDJPY', 'USDCHF', 'AUDUSD', 'USDCAD', 'NZDUSD',
    'EURGBP', 'EURJPY', 'GBPJPY', 'XAUUSD', 'XAGUSD', 'BTCUSD', 'ETHUSD',
    'SPX500', 'US30', 'UKOIL', 'USOIL'
  ];

  const timeframes = ['1M', '5M', '15M', '30M', '1H', '4H', '1D', '1W'];

  useEffect(() => {
    fetchTechnicalData();
  }, [selectedSymbol, timeframe]);

  useEffect(() => {
    if (ohlcvData.length > 0) {
      drawChart();
    }
  }, [ohlcvData, chartType, showIndicators]);

  const fetchTechnicalData = async () => {
    setIsLoading(true);
    try {
      // Fetch OHLCV data
      const response = await fetch(`/api/market/ohlcv?symbol=${selectedSymbol}&timeframe=${timeframe}&limit=100`);
      const data = await response.json();
      
      // Transform data to our format
      const ohlcv: OHLCV[] = data.map((candle: any) => ({
        timestamp: new Date(candle.t).getTime(),
        open: candle.o,
        high: candle.h,
        low: candle.l,
        close: candle.c,
        volume: candle.v || Math.random() * 1000000 // Mock volume if not available
      }));
      
      setOhlcvData(ohlcv);
      
      // Calculate technical indicators
      const calculatedIndicators = calculateIndicators(ohlcv);
      setIndicators(calculatedIndicators);
      
      // Find support/resistance levels
      const levels = findPriceLevels(ohlcv);
      setPriceLevels(levels);
      
    } catch (error) {
      console.error('Error fetching technical data:', error);
      // Generate mock data for demo
      generateMockData();
    } finally {
      setIsLoading(false);
    }
  };

  const generateMockData = () => {
    const mockData: OHLCV[] = [];
    let price = selectedSymbol.includes('JPY') ? 150 : selectedSymbol.includes('XAU') ? 2000 : 1.1;
    const now = Date.now();
    
    for (let i = 99; i >= 0; i--) {
      const timestamp = now - (i * getTimeframeMs(timeframe));
      const volatility = price * 0.002;
      const change = (Math.random() - 0.5) * volatility;
      
      const open = price;
      const close = price + change;
      const high = Math.max(open, close) + Math.random() * volatility * 0.5;
      const low = Math.min(open, close) - Math.random() * volatility * 0.5;
      const volume = Math.random() * 1000000;
      
      mockData.push({ timestamp, open, high, low, close, volume });
      price = close;
    }
    
    setOhlcvData(mockData);
    setIndicators(calculateIndicators(mockData));
    setPriceLevels(findPriceLevels(mockData));
  };

  const getTimeframeMs = (tf: string): number => {
    const timeframeMap: { [key: string]: number } = {
      '1M': 60 * 1000,
      '5M': 5 * 60 * 1000,
      '15M': 15 * 60 * 1000,
      '30M': 30 * 60 * 1000,
      '1H': 60 * 60 * 1000,
      '4H': 4 * 60 * 60 * 1000,
      '1D': 24 * 60 * 60 * 1000,
      '1W': 7 * 24 * 60 * 60 * 1000
    };
    return timeframeMap[tf] || 60 * 60 * 1000;
  };

  const calculateIndicators = (data: OHLCV[]): TechnicalIndicator[] => {
    if (data.length < 20) return [];
    
    const closes = data.map(d => d.close);
    const highs = data.map(d => d.high);
    const lows = data.map(d => d.low);
    
    // RSI
    const rsi = calculateRSI(closes, 14);
    
    // Moving Averages
    const sma20 = calculateSMA(closes, 20);
    const ema12 = calculateEMA(closes, 12);
    const ema26 = calculateEMA(closes, 26);
    
    // MACD
    const macd = ema12[ema12.length - 1] - ema26[ema26.length - 1];
    const macdSignal = calculateEMA([macd], 9)[0];
    
    // Bollinger Bands
    const bb = calculateBollingerBands(closes, 20, 2);
    
    // Stochastic
    const stochastic = calculateStochastic(highs, lows, closes, 14);
    
    const currentPrice = closes[closes.length - 1];
    
    return [
      {
        name: 'RSI (14)',
        value: rsi[rsi.length - 1],
        signal: rsi[rsi.length - 1] > 70 ? 'SELL' : rsi[rsi.length - 1] < 30 ? 'BUY' : 'NEUTRAL',
        description: rsi[rsi.length - 1] > 70 ? 'Overbought' : rsi[rsi.length - 1] < 30 ? 'Oversold' : 'Neutral'
      },
      {
        name: 'SMA (20)',
        value: sma20[sma20.length - 1],
        signal: currentPrice > sma20[sma20.length - 1] ? 'BUY' : 'SELL',
        description: currentPrice > sma20[sma20.length - 1] ? 'Price above SMA' : 'Price below SMA'
      },
      {
        name: 'MACD',
        value: macd,
        signal: macd > macdSignal ? 'BUY' : 'SELL',
        description: macd > macdSignal ? 'Bullish momentum' : 'Bearish momentum'
      },
      {
        name: 'Bollinger Bands',
        value: (currentPrice - bb.lower) / (bb.upper - bb.lower) * 100,
        signal: currentPrice > bb.upper ? 'SELL' : currentPrice < bb.lower ? 'BUY' : 'NEUTRAL',
        description: currentPrice > bb.upper ? 'Above upper band' : currentPrice < bb.lower ? 'Below lower band' : 'Within bands'
      },
      {
        name: 'Stochastic %K',
        value: stochastic.k,
        signal: stochastic.k > 80 ? 'SELL' : stochastic.k < 20 ? 'BUY' : 'NEUTRAL',
        description: stochastic.k > 80 ? 'Overbought' : stochastic.k < 20 ? 'Oversold' : 'Neutral'
      }
    ];
  };

  const calculateRSI = (prices: number[], period: number): number[] => {
    const rsi: number[] = [];
    for (let i = period; i < prices.length; i++) {
      let gains = 0, losses = 0;
      for (let j = i - period + 1; j <= i; j++) {
        const change = prices[j] - prices[j - 1];
        if (change > 0) gains += change;
        else losses -= change;
      }
      const avgGain = gains / period;
      const avgLoss = losses / period;
      const rs = avgGain / avgLoss;
      rsi.push(100 - (100 / (1 + rs)));
    }
    return rsi;
  };

  const calculateSMA = (prices: number[], period: number): number[] => {
    const sma: number[] = [];
    for (let i = period - 1; i < prices.length; i++) {
      const sum = prices.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
      sma.push(sum / period);
    }
    return sma;
  };

  const calculateEMA = (prices: number[], period: number): number[] => {
    const ema: number[] = [];
    const multiplier = 2 / (period + 1);
    ema[0] = prices[0];
    
    for (let i = 1; i < prices.length; i++) {
      ema[i] = (prices[i] * multiplier) + (ema[i - 1] * (1 - multiplier));
    }
    return ema;
  };

  const calculateBollingerBands = (prices: number[], period: number, deviation: number) => {
    const sma = calculateSMA(prices, period);
    const lastSMA = sma[sma.length - 1];
    
    const squaredDiffs = prices.slice(-period).map(price => Math.pow(price - lastSMA, 2));
    const variance = squaredDiffs.reduce((sum, diff) => sum + diff, 0) / period;
    const stdDev = Math.sqrt(variance);
    
    return {
      upper: lastSMA + (stdDev * deviation),
      middle: lastSMA,
      lower: lastSMA - (stdDev * deviation)
    };
  };

  const calculateStochastic = (highs: number[], lows: number[], closes: number[], period: number) => {
    const recentHighs = highs.slice(-period);
    const recentLows = lows.slice(-period);
    const currentClose = closes[closes.length - 1];
    
    const highestHigh = Math.max(...recentHighs);
    const lowestLow = Math.min(...recentLows);
    
    const k = ((currentClose - lowestLow) / (highestHigh - lowestLow)) * 100;
    
    return { k, d: k }; // Simplified - normally D is SMA of K
  };

  const findPriceLevels = (data: OHLCV[]): PriceLevel[] => {
    const levels: PriceLevel[] = [];
    const prices = data.map(d => ({ high: d.high, low: d.low }));
    
    // Find pivot highs and lows
    for (let i = 2; i < prices.length - 2; i++) {
      const current = prices[i];
      
      // Check for resistance (pivot high)
      if (current.high > prices[i-1].high && current.high > prices[i-2].high &&
          current.high > prices[i+1].high && current.high > prices[i+2].high) {
        levels.push({
          price: current.high,
          type: 'resistance',
          strength: Math.random() * 5 + 5, // Mock strength
          touches: Math.floor(Math.random() * 5) + 1
        });
      }
      
      // Check for support (pivot low)
      if (current.low < prices[i-1].low && current.low < prices[i-2].low &&
          current.low < prices[i+1].low && current.low < prices[i+2].low) {
        levels.push({
          price: current.low,
          type: 'support',
          strength: Math.random() * 5 + 5, // Mock strength
          touches: Math.floor(Math.random() * 5) + 1
        });
      }
    }
    
    return levels.slice(-10); // Keep only the most recent levels
  };

  const drawChart = () => {
    const canvas = chartRef.current;
    if (!canvas || ohlcvData.length === 0) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    const { width, height } = canvas;
    const padding = { top: 20, right: 60, bottom: 40, left: 60 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Calculate price range
    const prices = ohlcvData.flatMap(d => [d.high, d.low]);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice;
    
    // Helper functions
    const getX = (index: number) => padding.left + (index / (ohlcvData.length - 1)) * chartWidth;
    const getY = (price: number) => padding.top + ((maxPrice - price) / priceRange) * chartHeight;
    
    // Draw grid
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 1;
    
    // Horizontal grid lines
    for (let i = 0; i <= 10; i++) {
      const y = padding.top + (i / 10) * chartHeight;
      const price = maxPrice - (i / 10) * priceRange;
      
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(padding.left + chartWidth, y);
      ctx.stroke();
      
      // Price labels
      ctx.fillStyle = '#666';
      ctx.font = '12px Arial';
      ctx.textAlign = 'right';
      ctx.fillText(price.toFixed(5), padding.left - 5, y + 4);
    }
    
    // Vertical grid lines
    for (let i = 0; i < ohlcvData.length; i += Math.ceil(ohlcvData.length / 10)) {
      const x = getX(i);
      
      ctx.beginPath();
      ctx.moveTo(x, padding.top);
      ctx.lineTo(x, padding.top + chartHeight);
      ctx.stroke();
      
      // Time labels
      const date = new Date(ohlcvData[i].timestamp);
      ctx.fillStyle = '#666';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(date.toLocaleDateString(), x, height - 10);
    }
    
    // Draw price levels
    priceLevels.forEach(level => {
      const y = getY(level.price);
      ctx.strokeStyle = level.type === 'resistance' ? '#ff6b6b' : '#51cf66';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(padding.left + chartWidth, y);
      ctx.stroke();
      
      // Level label
      ctx.fillStyle = level.type === 'resistance' ? '#ff6b6b' : '#51cf66';
      ctx.font = '12px Arial';
      ctx.textAlign = 'left';
      ctx.fillText(`${level.type.toUpperCase()} ${level.price.toFixed(5)}`, padding.left + 5, y - 5);
    });
    
    ctx.setLineDash([]);
    
    // Draw chart based on type
    if (chartType === 'candlestick') {
      drawCandlesticks(ctx, getX, getY);
    } else if (chartType === 'line') {
      drawLine(ctx, getX, getY);
    } else if (chartType === 'area') {
      drawArea(ctx, getX, getY);
    }
  };

  const drawCandlesticks = (ctx: CanvasRenderingContext2D, getX: (i: number) => number, getY: (price: number) => number) => {
    const candleWidth = Math.max(2, (chartRef.current!.width - 120) / ohlcvData.length * 0.8);
    
    ohlcvData.forEach((candle, index) => {
      const x = getX(index);
      const isGreen = candle.close >= candle.open;
      
      // Draw wick
      ctx.strokeStyle = isGreen ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, getY(candle.high));
      ctx.lineTo(x, getY(candle.low));
      ctx.stroke();
      
      // Draw body
      const bodyTop = getY(Math.max(candle.open, candle.close));
      const bodyBottom = getY(Math.min(candle.open, candle.close));
      const bodyHeight = bodyBottom - bodyTop;
      
      ctx.fillStyle = isGreen ? '#22c55e' : '#ef4444';
      ctx.fillRect(x - candleWidth / 2, bodyTop, candleWidth, Math.max(1, bodyHeight));
    });
  };

  const drawLine = (ctx: CanvasRenderingContext2D, getX: (i: number) => number, getY: (price: number) => number) => {
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    
    ohlcvData.forEach((candle, index) => {
      const x = getX(index);
      const y = getY(candle.close);
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    
    ctx.stroke();
  };

  const drawArea = (ctx: CanvasRenderingContext2D, getX: (i: number) => number, getY: (price: number) => number) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, chartRef.current!.height);
    gradient.addColorStop(0, 'rgba(59, 130, 246, 0.3)');
    gradient.addColorStop(1, 'rgba(59, 130, 246, 0.05)');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    
    ohlcvData.forEach((candle, index) => {
      const x = getX(index);
      const y = getY(candle.close);
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    
    // Complete the area
    const lastX = getX(ohlcvData.length - 1);
    const firstX = getX(0);
    const bottomY = getY(Math.min(...ohlcvData.map(d => d.low))) + 50;
    
    ctx.lineTo(lastX, bottomY);
    ctx.lineTo(firstX, bottomY);
    ctx.closePath();
    ctx.fill();
    
    // Draw the line on top
    drawLine(ctx, getX, getY);
  };

  const getSignalColor = (signal: string) => {
    switch (signal) {
      case 'BUY': return 'text-green-300 bg-green-900/30 border-green-500';
      case 'SELL': return 'text-red-300 bg-red-900/30 border-red-500';
      case 'NEUTRAL': return 'text-gray-300 bg-gray-900/30 border-gray-500';
      default: return 'text-gray-300 bg-gray-900/30 border-gray-500';
    }
  };

  return (
    <div className="bg-dark-800 rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center">
          <BarChart3 className="mr-3 h-6 w-6 text-primary-500" />
          Enhanced Technical Analysis
        </h2>
        
        <div className="flex items-center space-x-3">
          <select
            value={selectedSymbol}
            onChange={(e) => setSelectedSymbol(e.target.value)}
            className="px-3 py-2 bg-dark-700 border border-dark-600 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {symbols.map(symbol => (
              <option key={symbol} value={symbol} className="bg-dark-700 text-white">{symbol}</option>
            ))}
          </select>
          
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="px-3 py-2 bg-dark-700 border border-dark-600 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {timeframes.map(tf => (
              <option key={tf} value={tf} className="bg-dark-700 text-white">{tf}</option>
            ))}
          </select>
          
          <div className="flex bg-dark-700 rounded-lg p-1">
            {(['candlestick', 'line', 'area'] as const).map(type => (
              <button
                key={type}
                onClick={() => setChartType(type)}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  chartType === type ? 'bg-primary-600 text-white shadow-sm' : 'text-gray-400'
                }`}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>
          
          <button
            onClick={() => setShowIndicators(!showIndicators)}
            className={`p-2 rounded-md ${showIndicators ? 'bg-primary-600 text-white' : 'text-gray-400'}`}
          >
            <Settings className="h-5 w-5" />
          </button>
          
          <button
            onClick={fetchTechnicalData}
            disabled={isLoading}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 flex items-center"
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Price Chart */}
      <div className="mb-6">
        <div className="bg-dark-700 border border-dark-600 rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">{selectedSymbol} - {timeframe}</h3>
            {ohlcvData.length > 0 && (
              <div className="flex items-center space-x-6 text-sm">
                <div className="flex items-center space-x-2">
                  <span className="text-gray-400">Current:</span>
                  <span className="font-semibold text-white">{ohlcvData[ohlcvData.length - 1]?.close.toFixed(5)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-400">Change:</span>
                  <span className={`font-semibold ${
                    ohlcvData[ohlcvData.length - 1]?.close >= ohlcvData[ohlcvData.length - 1]?.open 
                      ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {((ohlcvData[ohlcvData.length - 1]?.close - ohlcvData[ohlcvData.length - 1]?.open) || 0).toFixed(5)}
                  </span>
                </div>
              </div>
            )}
          </div>
          
          <canvas
            ref={chartRef}
            width={800}
            height={400}
            className="w-full h-96 border border-dark-600 rounded cursor-crosshair"
          />
        </div>
      </div>

      {/* Technical Indicators */}
      {showIndicators && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {indicators.map((indicator, index) => (
            <div key={index} className="bg-dark-700 border border-dark-600 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-white">{indicator.name}</h4>
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getSignalColor(indicator.signal)}`}>
                  {indicator.signal}
                </span>
              </div>
              <div className="text-2xl font-bold text-white mb-1">
                {indicator.value.toFixed(2)}
              </div>
              <div className="text-sm text-gray-400">
                {indicator.description}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Support/Resistance Levels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-dark-700 border border-green-500/30 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-green-400 mb-3 flex items-center">
            <TrendingUp className="mr-2 h-5 w-5" />
            Support Levels
          </h3>
          <div className="space-y-2">
            {priceLevels
              .filter(level => level.type === 'support')
              .sort((a, b) => b.price - a.price)
              .slice(0, 5)
              .map((level, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="font-semibold text-white">{level.price.toFixed(5)}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-green-400">Strength: {level.strength.toFixed(1)}</span>
                    <span className="text-xs text-green-300">{level.touches} touches</span>
                  </div>
                </div>
              ))}
          </div>
        </div>

        <div className="bg-dark-700 border border-red-500/30 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-red-400 mb-3 flex items-center">
            <TrendingDown className="mr-2 h-5 w-5" />
            Resistance Levels
          </h3>
          <div className="space-y-2">
            {priceLevels
              .filter(level => level.type === 'resistance')
              .sort((a, b) => a.price - b.price)
              .slice(0, 5)
              .map((level, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="font-semibold text-white">{level.price.toFixed(5)}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-red-400">Strength: {level.strength.toFixed(1)}</span>
                    <span className="text-xs text-red-300">{level.touches} touches</span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedTechnicalAnalysis;
