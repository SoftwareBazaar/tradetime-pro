import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, RotateCcw, ArrowUpDown, Info } from 'lucide-react';

interface CorrelationData {
  pair1: string;
  pair2: string;
  correlation: number;
  strength: 'Very Strong' | 'Strong' | 'Moderate' | 'Weak' | 'Very Weak';
  type: 'Positive' | 'Negative';
  lastUpdate: string;
}

interface TradingRecommendation {
  pair: string;
  action: 'BUY' | 'SELL' | 'HOLD';
  confidence: number;
  reasoning: string;
  correlatedWith: string;
  riskLevel: 'Low' | 'Medium' | 'High';
}

const CorrelationMatrix: React.FC = () => {
  const [correlations, setCorrelations] = useState<CorrelationData[]>([]);
  const [recommendations, setRecommendations] = useState<TradingRecommendation[]>([]);
  const [selectedPairs, setSelectedPairs] = useState<string[]>([
    'EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD', 'DXY'
  ]);
  const [timeframe, setTimeframe] = useState('4H');
  const [isLoading, setIsLoading] = useState(false);

  const majorPairs = [
    'EURUSD', 'GBPUSD', 'USDJPY', 'USDCHF', 'AUDUSD', 'USDCAD', 'NZDUSD',
    'EURGBP', 'EURJPY', 'GBPJPY', 'XAUUSD', 'XAGUSD', 'DXY', 'SPX500', 'US30'
  ];

  useEffect(() => {
    fetchCorrelations();
    generateRecommendations();
    
    // Auto-refresh every 5 minutes
    const interval = setInterval(() => {
      fetchCorrelations();
      generateRecommendations();
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [selectedPairs, timeframe]);

  const fetchCorrelations = async () => {
    setIsLoading(true);
    try {
      // Mock API call - replace with actual API
      const mockCorrelations: CorrelationData[] = [
        {
          pair1: 'DXY',
          pair2: 'XAUUSD',
          correlation: -0.85,
          strength: 'Very Strong',
          type: 'Negative',
          lastUpdate: new Date().toISOString()
        },
        {
          pair1: 'EURUSD',
          pair2: 'DXY',
          correlation: -0.78,
          strength: 'Strong',
          type: 'Negative',
          lastUpdate: new Date().toISOString()
        },
        {
          pair1: 'GBPUSD',
          pair2: 'EURUSD',
          correlation: 0.72,
          strength: 'Strong',
          type: 'Positive',
          lastUpdate: new Date().toISOString()
        },
        {
          pair1: 'USDJPY',
          pair2: 'SPX500',
          correlation: 0.65,
          strength: 'Moderate',
          type: 'Positive',
          lastUpdate: new Date().toISOString()
        },
        {
          pair1: 'XAUUSD',
          pair2: 'XAGUSD',
          correlation: 0.88,
          strength: 'Very Strong',
          type: 'Positive',
          lastUpdate: new Date().toISOString()
        },
        {
          pair1: 'AUDUSD',
          pair2: 'XAUUSD',
          correlation: 0.45,
          strength: 'Moderate',
          type: 'Positive',
          lastUpdate: new Date().toISOString()
        }
      ];

      // Filter correlations based on selected pairs
      const filteredCorrelations = mockCorrelations.filter(corr => 
        selectedPairs.includes(corr.pair1) && selectedPairs.includes(corr.pair2)
      );

      setCorrelations(filteredCorrelations);
    } catch (error) {
      console.error('Error fetching correlations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateRecommendations = () => {
    // Mock trading recommendations based on correlations
    const mockRecommendations: TradingRecommendation[] = [
      {
        pair: 'XAUUSD',
        action: 'BUY',
        confidence: 85,
        reasoning: 'DXY showing weakness, strong negative correlation suggests Gold will rise',
        correlatedWith: 'DXY',
        riskLevel: 'Medium'
      },
      {
        pair: 'EURUSD',
        action: 'BUY',
        confidence: 72,
        reasoning: 'DXY bearish momentum, EUR showing strength vs USD',
        correlatedWith: 'DXY',
        riskLevel: 'Medium'
      },
      {
        pair: 'GBPUSD',
        action: 'BUY',
        confidence: 68,
        reasoning: 'Following EURUSD strength, positive correlation active',
        correlatedWith: 'EURUSD',
        riskLevel: 'Low'
      }
    ];

    setRecommendations(mockRecommendations);
  };

  const getCorrelationColor = (correlation: number) => {
    const abs = Math.abs(correlation);
    if (abs >= 0.8) return correlation > 0 ? 'bg-green-600' : 'bg-red-600';
    if (abs >= 0.6) return correlation > 0 ? 'bg-green-500' : 'bg-red-500';
    if (abs >= 0.4) return correlation > 0 ? 'bg-green-400' : 'bg-red-400';
    if (abs >= 0.2) return correlation > 0 ? 'bg-green-300' : 'bg-red-300';
    return 'bg-gray-300';
  };

  const getCorrelationStrength = (correlation: number) => {
    const abs = Math.abs(correlation);
    if (abs >= 0.8) return 'Very Strong';
    if (abs >= 0.6) return 'Strong';
    if (abs >= 0.4) return 'Moderate';
    if (abs >= 0.2) return 'Weak';
    return 'Very Weak';
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'BUY': return 'bg-green-100 text-green-800 border-green-200';
      case 'SELL': return 'bg-red-100 text-red-800 border-red-200';
      case 'HOLD': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'High': return 'text-red-600';
      case 'Medium': return 'text-yellow-600';
      case 'Low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center">
          <ArrowUpDown className="mr-3 h-6 w-6 text-blue-600" />
          Correlation Analysis
        </h2>
        
        <div className="flex items-center space-x-4">
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="1H">1 Hour</option>
            <option value="4H">4 Hours</option>
            <option value="1D">1 Day</option>
            <option value="1W">1 Week</option>
          </select>
          
          <button
            onClick={() => {
              fetchCorrelations();
              generateRecommendations();
            }}
            disabled={isLoading}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
          >
            <RotateCcw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Pair Selection */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Select Pairs to Analyze</h3>
        <div className="flex flex-wrap gap-2">
          {majorPairs.map(pair => (
            <button
              key={pair}
              onClick={() => {
                if (selectedPairs.includes(pair)) {
                  setSelectedPairs(prev => prev.filter(p => p !== pair));
                } else if (selectedPairs.length < 8) {
                  setSelectedPairs(prev => [...prev, pair]);
                }
              }}
              className={`px-3 py-1 rounded-md text-sm font-medium border ${
                selectedPairs.includes(pair)
                  ? 'bg-blue-100 text-blue-800 border-blue-300'
                  : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
              } ${selectedPairs.length >= 8 && !selectedPairs.includes(pair) ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={selectedPairs.length >= 8 && !selectedPairs.includes(pair)}
            >
              {pair}
            </button>
          ))}
        </div>
        <p className="text-sm text-gray-500 mt-2">
          Select up to 8 pairs for correlation analysis
        </p>
      </div>

      {/* Correlation Matrix */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-4">Correlation Matrix</h3>
        <div className="overflow-x-auto">
          <div className="grid gap-3">
            {correlations.map((corr, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-gray-900">{corr.pair1}</span>
                      <ArrowUpDown className="h-4 w-4 text-gray-500" />
                      <span className="font-bold text-gray-900">{corr.pair2}</span>
                    </div>
                    
                    <div className={`px-3 py-1 rounded-full text-white text-sm font-medium ${getCorrelationColor(corr.correlation)}`}>
                      {corr.correlation.toFixed(2)}
                    </div>
                    
                    <span className="text-sm text-gray-600">{corr.strength}</span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {corr.type === 'Positive' ? (
                      <TrendingUp className="h-5 w-5 text-green-600" />
                    ) : (
                      <TrendingDown className="h-5 w-5 text-red-600" />
                    )}
                    <span className={`text-sm font-medium ${corr.type === 'Positive' ? 'text-green-600' : 'text-red-600'}`}>
                      {corr.type}
                    </span>
                  </div>
                </div>
                
                <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${getCorrelationColor(corr.correlation)}`}
                    style={{ width: `${Math.abs(corr.correlation) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Trading Recommendations */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Info className="mr-2 h-5 w-5 text-blue-600" />
          Trading Recommendations
        </h3>
        
        <div className="grid gap-4">
          {recommendations.map((rec, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <span className="text-xl font-bold text-gray-900">{rec.pair}</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getActionColor(rec.action)}`}>
                    {rec.action}
                  </span>
                  <span className="text-sm text-gray-600">
                    Confidence: <span className="font-semibold">{rec.confidence}%</span>
                  </span>
                </div>
                
                <div className="text-right">
                  <div className="text-sm text-gray-600">Risk Level</div>
                  <div className={`font-semibold ${getRiskColor(rec.riskLevel)}`}>
                    {rec.riskLevel}
                  </div>
                </div>
              </div>
              
              <p className="text-gray-700 mb-2">{rec.reasoning}</p>
              
              <div className="flex items-center text-sm text-gray-500">
                <span>Correlated with: </span>
                <span className="font-semibold ml-1">{rec.correlatedWith}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Correlation Legend */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-semibold mb-2">Correlation Strength Guide</h4>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-600 rounded"></div>
            <span>Very Strong (±0.8+)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span>Strong (±0.6-0.8)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-400 rounded"></div>
            <span>Moderate (±0.4-0.6)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-300 rounded"></div>
            <span>Weak (±0.2-0.4)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-gray-300 rounded"></div>
            <span>Very Weak (±0.0-0.2)</span>
          </div>
        </div>
        <p className="text-xs text-gray-600 mt-2">
          Green indicates positive correlation, Red indicates negative correlation
        </p>
      </div>
    </div>
  );
};

export default CorrelationMatrix;
