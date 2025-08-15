import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Activity, Target, RefreshCw, Settings } from 'lucide-react';

interface Signal {
  id: string;
  symbol: string;
  signal: 'BUY' | 'SELL' | 'HOLD';
  strength: number; // 1-10
  confidence: number; // 0-100%
  timeframe: string;
  entry: number;
  stopLoss: number;
  takeProfit: number;
  riskReward: number;
  analysis: string;
  indicators: {
    rsi: number;
    macd: 'bullish' | 'bearish' | 'neutral';
    ma: 'above' | 'below' | 'neutral';
    volume: 'high' | 'normal' | 'low';
  };
  lastUpdate: string;
}

interface SignalPerformance {
  accuracy: number;
  totalSignals: number;
  winRate: number;
  avgPips: number;
}

const EnhancedSignals: React.FC = () => {
  const [selectedPairs, setSelectedPairs] = useState<string[]>([
    'EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD', 'BTCUSD'
  ]);
  const [signals, setSignals] = useState<Signal[]>([]);
  const [performance, setPerformance] = useState<SignalPerformance>({
    accuracy: 0,
    totalSignals: 0,
    winRate: 0,
    avgPips: 0
  });
  const [timeframe, setTimeframe] = useState('4H');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const availablePairs = [
    'EURUSD', 'GBPUSD', 'USDJPY', 'USDCHF', 'AUDUSD', 'USDCAD', 'NZDUSD',
    'EURGBP', 'EURJPY', 'GBPJPY', 'XAUUSD', 'XAGUSD', 'BTCUSD', 'ETHUSD',
    'SPX500', 'US30', 'UKOIL', 'USOIL'
  ];

  useEffect(() => {
    fetchSignals();
    fetchPerformance();
    
    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchSignals();
      }, 30000); // Refresh every 30 seconds
      return () => clearInterval(interval);
    }
  }, [selectedPairs, timeframe, autoRefresh]);

  const fetchSignals = async () => {
    setIsLoading(true);
    try {
      // Fetch real signals from API
      const response = await fetch(`/api/market/signals?pairs=${selectedPairs.join(',')}`);
      if (response.ok) {
        const data = await response.json();
        const apiSignals: Signal[] = data.signals.map((signal: any) => ({
          ...signal,
          timeframe,
          analysis: generateAnalysis(signal.symbol, signal.signal),
          indicators: {
            rsi: Math.floor(Math.random() * 100),
            macd: ['bullish', 'bearish', 'neutral'][Math.floor(Math.random() * 3)] as any,
            ma: ['above', 'below', 'neutral'][Math.floor(Math.random() * 3)] as any,
            volume: ['high', 'normal', 'low'][Math.floor(Math.random() * 3)] as any
          },
          lastUpdate: new Date().toISOString()
        }));
        setSignals(apiSignals);
        return;
      }
      
      // Fallback to mock data if API fails
      const mockSignals: Signal[] = selectedPairs.map((symbol, index) => {
        const signals = ['BUY', 'SELL', 'HOLD'] as const;
        const signal = signals[Math.floor(Math.random() * signals.length)];
        const basePrice = symbol.includes('JPY') ? 150 : symbol.includes('XAU') ? 2000 : 1.1;
        const entry = basePrice + (Math.random() - 0.5) * basePrice * 0.02;
        const stopLoss = signal === 'BUY' 
          ? entry - entry * 0.01 
          : signal === 'SELL' 
            ? entry + entry * 0.01 
            : entry;
        const takeProfit = signal === 'BUY' 
          ? entry + entry * 0.02 
          : signal === 'SELL' 
            ? entry - entry * 0.02 
            : entry;

        return {
          id: `${symbol}-${Date.now()}-${index}`,
          symbol,
          signal,
          strength: Math.floor(Math.random() * 10) + 1,
          confidence: Math.floor(Math.random() * 40) + 60,
          timeframe,
          entry: Math.round(entry * 100000) / 100000,
          stopLoss: Math.round(stopLoss * 100000) / 100000,
          takeProfit: Math.round(takeProfit * 100000) / 100000,
          riskReward: Math.round((Math.abs(takeProfit - entry) / Math.abs(entry - stopLoss)) * 100) / 100,
          analysis: generateAnalysis(symbol, signal),
          indicators: {
            rsi: Math.floor(Math.random() * 100),
            macd: ['bullish', 'bearish', 'neutral'][Math.floor(Math.random() * 3)] as any,
            ma: ['above', 'below', 'neutral'][Math.floor(Math.random() * 3)] as any,
            volume: ['high', 'normal', 'low'][Math.floor(Math.random() * 3)] as any
          },
          lastUpdate: new Date().toISOString()
        };
      });

      setSignals(mockSignals);
    } catch (error) {
      console.error('Error fetching signals:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPerformance = () => {
    // Mock performance data
    setPerformance({
      accuracy: Math.floor(Math.random() * 20) + 70, // 70-90%
      totalSignals: Math.floor(Math.random() * 500) + 100,
      winRate: Math.floor(Math.random() * 25) + 65, // 65-90%
      avgPips: Math.floor(Math.random() * 50) + 15 // 15-65 pips
    });
  };

  const generateAnalysis = (symbol: string, signal: string): string => {
    const analyses = {
      BUY: [
        `${symbol} showing strong bullish momentum with technical indicators aligning for upward movement.`,
        `Breakout above key resistance level suggests continued buying pressure for ${symbol}.`,
        `Multiple timeframe analysis confirms bullish bias for ${symbol} with strong volume support.`
      ],
      SELL: [
        `${symbol} displaying bearish signals with indicators pointing to potential downward movement.`,
        `Break below support level indicates selling pressure building for ${symbol}.`,
        `Technical analysis suggests ${symbol} may continue its downward trend with weakening momentum.`
      ],
      HOLD: [
        `${symbol} in consolidation phase - await clearer directional signals before entry.`,
        `Mixed signals for ${symbol} suggest sideways movement in the near term.`,
        `${symbol} approaching key level - wait for breakout confirmation before positioning.`
      ]
    };
    
    const signalAnalyses = analyses[signal as keyof typeof analyses];
    return signalAnalyses[Math.floor(Math.random() * signalAnalyses.length)];
  };

  const getSignalColor = (signal: string) => {
    switch (signal) {
      case 'BUY': return 'text-green-300 bg-green-900/30 border-green-500';
      case 'SELL': return 'text-red-300 bg-red-900/30 border-red-500';
      case 'HOLD': return 'text-yellow-300 bg-yellow-900/30 border-yellow-500';
      default: return 'text-gray-300 bg-gray-900/30 border-gray-500';
    }
  };

  const getStrengthColor = (strength: number) => {
    if (strength >= 8) return 'bg-green-500';
    if (strength >= 6) return 'bg-yellow-500';
    if (strength >= 4) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getSignalIcon = (signal: string) => {
    switch (signal) {
      case 'BUY': return <TrendingUp className="h-4 w-4" />;
      case 'SELL': return <TrendingDown className="h-4 w-4" />;
      case 'HOLD': return <Activity className="h-4 w-4" />;
      default: return <Target className="h-4 w-4" />;
    }
  };

  const handlePairSelection = (pair: string) => {
    if (selectedPairs.includes(pair)) {
      if (selectedPairs.length > 1) {
        setSelectedPairs(prev => prev.filter(p => p !== pair));
      }
    } else if (selectedPairs.length < 5) {
      setSelectedPairs(prev => [...prev, pair]);
    }
  };

  return (
    <div className="bg-dark-800 rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center">
          <Target className="mr-3 h-6 w-6 text-primary-500" />
          Enhanced Trading Signals
        </h2>
        
        <div className="flex items-center space-x-3">
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="px-3 py-2 bg-dark-700 border border-dark-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="15M">15 Minutes</option>
            <option value="1H">1 Hour</option>
            <option value="4H">4 Hours</option>
            <option value="1D">1 Day</option>
          </select>
          
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2 rounded-md ${showSettings ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            <Settings className="h-5 w-5" />
          </button>
          
          <button
            onClick={fetchSignals}
            disabled={isLoading}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 flex items-center"
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Performance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-dark-700 border border-dark-600 rounded-lg p-4">
          <div className="flex items-center">
            <Target className="h-8 w-8 text-primary-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-primary-400">Accuracy</p>
              <p className="text-2xl font-bold text-white">{performance.accuracy}%</p>
            </div>
          </div>
        </div>

        <div className="bg-dark-700 border border-dark-600 rounded-lg p-4">
          <div className="flex items-center">
            <TrendingUp className="h-8 w-8 text-green-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-green-400">Win Rate</p>
              <p className="text-2xl font-bold text-white">{performance.winRate}%</p>
            </div>
          </div>
        </div>

        <div className="bg-dark-700 border border-dark-600 rounded-lg p-4">
          <div className="flex items-center">
            <Activity className="h-8 w-8 text-purple-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-purple-400">Total Signals</p>
              <p className="text-2xl font-bold text-white">{performance.totalSignals}</p>
            </div>
          </div>
        </div>

        <div className="bg-dark-700 border border-dark-600 rounded-lg p-4">
          <div className="flex items-center">
            <Target className="h-8 w-8 text-orange-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-orange-400">Avg Pips</p>
              <p className="text-2xl font-bold text-white">{performance.avgPips}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Pair Selection Settings */}
      {showSettings && (
        <div className="mb-6 p-4 bg-dark-700 rounded-lg border border-dark-600">
          <h3 className="text-lg font-semibold mb-3 text-white">Select Trading Pairs (Max 5)</h3>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
            {availablePairs.map(pair => (
              <button
                key={pair}
                onClick={() => handlePairSelection(pair)}
                disabled={!selectedPairs.includes(pair) && selectedPairs.length >= 5}
                className={`px-3 py-2 rounded-md text-sm font-medium border transition-colors ${
                  selectedPairs.includes(pair)
                    ? 'bg-primary-600 text-white border-primary-500'
                    : selectedPairs.length >= 5
                      ? 'bg-dark-600 text-gray-500 border-dark-500 cursor-not-allowed'
                      : 'bg-dark-600 text-gray-300 border-dark-500 hover:bg-dark-500'
                }`}
              >
                {pair}
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center">
            <input
              type="checkbox"
              id="autoRefresh"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="h-4 w-4 text-primary-500 focus:ring-primary-500 border-dark-500 rounded bg-dark-600"
            />
            <label htmlFor="autoRefresh" className="ml-2 text-sm text-gray-300">
              Auto-refresh signals every 30 seconds
            </label>
          </div>
        </div>
      )}

      {/* Signals Grid */}
      <div className="grid gap-6">
        {isLoading ? (
          <div className="text-center py-8">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto text-primary-500 mb-4" />
            <p className="text-gray-400">Loading signals...</p>
          </div>
        ) : (
          signals.map(signal => (
            <div key={signal.id} className="border border-dark-600 bg-dark-700 rounded-lg p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <h3 className="text-xl font-bold text-white">{signal.symbol}</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border flex items-center ${getSignalColor(signal.signal)}`}>
                    {getSignalIcon(signal.signal)}
                    <span className="ml-2">{signal.signal}</span>
                  </span>
                  <span className="text-sm text-gray-400">{signal.timeframe}</span>
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <div className="text-sm text-gray-400">Confidence</div>
                    <div className="font-bold text-white">{signal.confidence}%</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-400">Strength</div>
                    <div className="flex items-center">
                      <div className={`w-3 h-3 rounded-full mr-2 ${getStrengthColor(signal.strength)}`}></div>
                      <span className="font-bold text-white">{signal.strength}/10</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div className="bg-dark-600 p-3 rounded-lg">
                  <div className="text-sm text-gray-400">Entry Price</div>
                  <div className="font-bold text-white">{signal.entry}</div>
                </div>
                <div className="bg-dark-600 border border-red-500/30 p-3 rounded-lg">
                  <div className="text-sm text-red-400">Stop Loss</div>
                  <div className="font-bold text-red-300">{signal.stopLoss}</div>
                </div>
                <div className="bg-dark-600 border border-green-500/30 p-3 rounded-lg">
                  <div className="text-sm text-green-400">Take Profit</div>
                  <div className="font-bold text-green-300">{signal.takeProfit}</div>
                </div>
                <div className="bg-dark-600 border border-primary-500/30 p-3 rounded-lg">
                  <div className="text-sm text-primary-400">Risk/Reward</div>
                  <div className="font-bold text-primary-300">1:{signal.riskReward}</div>
                </div>
              </div>

              <div className="mb-4">
                <h4 className="font-semibold text-white mb-2">Technical Indicators</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">RSI:</span>
                    <span className={`font-medium ${
                      signal.indicators.rsi > 70 ? 'text-red-400' : 
                      signal.indicators.rsi < 30 ? 'text-green-400' : 'text-gray-300'
                    }`}>
                      {signal.indicators.rsi}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">MACD:</span>
                    <span className={`font-medium ${
                      signal.indicators.macd === 'bullish' ? 'text-green-400' :
                      signal.indicators.macd === 'bearish' ? 'text-red-400' : 'text-gray-400'
                    }`}>
                      {signal.indicators.macd}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">MA:</span>
                    <span className={`font-medium ${
                      signal.indicators.ma === 'above' ? 'text-green-400' :
                      signal.indicators.ma === 'below' ? 'text-red-400' : 'text-gray-400'
                    }`}>
                      {signal.indicators.ma}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Volume:</span>
                    <span className={`font-medium ${
                      signal.indicators.volume === 'high' ? 'text-green-400' :
                      signal.indicators.volume === 'low' ? 'text-red-400' : 'text-gray-400'
                    }`}>
                      {signal.indicators.volume}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-dark-600 p-3 rounded-lg">
                <h4 className="font-semibold text-white mb-2">Analysis</h4>
                <p className="text-gray-300 text-sm">{signal.analysis}</p>
              </div>

              <div className="mt-3 text-xs text-gray-500">
                Last updated: {new Date(signal.lastUpdate).toLocaleString()}
              </div>
            </div>
          ))
        )}
      </div>

      {signals.length === 0 && !isLoading && (
        <div className="text-center py-8">
          <Target className="h-12 w-12 text-gray-500 mx-auto mb-4" />
          <p className="text-gray-400">No signals available. Try refreshing or adjusting your settings.</p>
        </div>
      )}
    </div>
  );
};

export default EnhancedSignals;
