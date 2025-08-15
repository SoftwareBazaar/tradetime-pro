import axios from 'axios';

export interface SessionAnalysis {
  date: string;
  session: 'Asian' | 'European' | 'American';
  bias: 'Bullish' | 'Bearish' | 'Neutral';
  confidence: number;
  keyLevels: {
    resistance: number[];
    support: number[];
  };
  volatility: {
    current: number;
    average: number;
    level: 'Low' | 'Medium' | 'High';
  };
  predictions: {
    timeframe: string;
    direction: 'Up' | 'Down' | 'Sideways';
    probability: number;
    targetPrice: number;
  }[];
  insights: string[];
  riskFactors: string[];
}

export interface MarketBias {
  symbol: string;
  timeframe: string;
  bias: 'Bullish' | 'Bearish' | 'Neutral';
  strength: number; // 1-10
  lastUpdate: string;
  factors: {
    technical: string[];
    fundamental: string[];
    sentiment: string[];
  };
}

export interface VolatilityAnalysis {
  symbol: string;
  current: number;
  average20: number;
  average50: number;
  percentile: number;
  level: 'Low' | 'Medium' | 'High' | 'Extreme';
  forecast: {
    next1h: number;
    next4h: number;
    next24h: number;
  };
}

export interface PredictionResult {
  symbol: string;
  timeframe: string;
  prediction: {
    direction: 'Bullish' | 'Bearish' | 'Neutral';
    confidence: number;
    targetPrice: number;
    stopLoss: number;
    timeHorizon: string;
  };
  reasoning: string[];
  signals: {
    technical: { indicator: string; signal: string; strength: number }[];
    fundamental: { factor: string; impact: string; weight: number }[];
  };
}

class AIAnalysisService {
  private static instance: AIAnalysisService;
  private baseURL = '/api/analysis';

  static getInstance(): AIAnalysisService {
    if (!AIAnalysisService.instance) {
      AIAnalysisService.instance = new AIAnalysisService();
    }
    return AIAnalysisService.instance;
  }

  async getSessionAnalysis(
    symbol: string = 'EURUSD',
    date?: string
  ): Promise<SessionAnalysis> {
    try {
      const params = new URLSearchParams();
      params.append('symbol', symbol);
      if (date) params.append('date', date);

      const response = await axios.get(`${this.baseURL}/session-overview?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching session analysis:', error);
      throw error;
    }
  }

  async getMarketBias(
    symbols: string[] = ['EURUSD', 'GBPUSD', 'USDJPY'],
    timeframes: string[] = ['1H', '4H', '1D']
  ): Promise<MarketBias[]> {
    try {
      const response = await axios.post(`${this.baseURL}/market-bias`, {
        symbols,
        timeframes
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching market bias:', error);
      throw error;
    }
  }

  async getVolatilityAnalysis(symbol: string): Promise<VolatilityAnalysis> {
    try {
      const response = await axios.get(`${this.baseURL}/volatility?symbol=${symbol}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching volatility analysis:', error);
      throw error;
    }
  }

  async getDailyPredictions(
    symbols: string[] = ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
  ): Promise<PredictionResult[]> {
    try {
      const response = await axios.post(`${this.baseURL}/predictions`, {
        symbols,
        timeHorizon: '1D'
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching daily predictions:', error);
      throw error;
    }
  }

  async generateMarketInsights(
    symbol: string,
    timeframe: string = '4H'
  ): Promise<{
    summary: string;
    keyPoints: string[];
    tradingOpportunities: {
      type: 'Buy' | 'Sell';
      entry: number;
      stopLoss: number;
      takeProfit: number;
      riskReward: number;
      probability: number;
    }[];
    riskFactors: string[];
  }> {
    try {
      const response = await axios.post(`${this.baseURL}/generate-insights`, {
        symbol,
        timeframe
      });
      return response.data;
    } catch (error) {
      console.error('Error generating market insights:', error);
      throw error;
    }
  }

  async getMultiTimeframeAnalysis(
    symbol: string
  ): Promise<{
    symbol: string;
    timeframes: {
      '15M': { bias: string; strength: number; signals: string[] };
      '1H': { bias: string; strength: number; signals: string[] };
      '4H': { bias: string; strength: number; signals: string[] };
      '1D': { bias: string; strength: number; signals: string[] };
    };
    overallBias: string;
    confidence: number;
    conflictingSignals: string[];
  }> {
    try {
      const response = await axios.get(`${this.baseURL}/multi-timeframe?symbol=${symbol}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching multi-timeframe analysis:', error);
      throw error;
    }
  }

  async getEconomicImpactAnalysis(
    date?: string
  ): Promise<{
    date: string;
    highImpactEvents: {
      time: string;
      currency: string;
      event: string;
      impact: 'High' | 'Medium' | 'Low';
      forecast: string;
      previous: string;
      potentialEffect: string;
      affectedPairs: string[];
    }[];
    marketSentiment: {
      overall: 'Risk-On' | 'Risk-Off' | 'Neutral';
      confidence: number;
      factors: string[];
    };
    tradingRecommendations: string[];
  }> {
    try {
      const params = date ? `?date=${date}` : '';
      const response = await axios.get(`${this.baseURL}/economic-impact${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching economic impact analysis:', error);
      throw error;
    }
  }

  // Real-time analysis updates
  subscribeToAnalysisUpdates(
    symbols: string[],
    callback: (analysis: any) => void
  ): () => void {
    const eventSource = new EventSource(
      `${this.baseURL}/stream?symbols=${symbols.join(',')}`
    );
    
    eventSource.onmessage = (event) => {
      try {
        const analysis = JSON.parse(event.data);
        callback(analysis);
      } catch (error) {
        console.error('Error parsing analysis stream data:', error);
      }
    };

    eventSource.onerror = (error) => {
      console.error('Analysis stream error:', error);
    };

    return () => {
      eventSource.close();
    };
  }

  // Backtesting for AI predictions
  async backtestPredictions(
    symbol: string,
    startDate: string,
    endDate: string,
    timeframe: string = '4H'
  ): Promise<{
    totalPredictions: number;
    correctPredictions: number;
    accuracy: number;
    averageConfidence: number;
    profitability: {
      totalPips: number;
      winRate: number;
      profitFactor: number;
    };
    performanceByTimeframe: {
      [key: string]: {
        accuracy: number;
        totalTrades: number;
        avgPips: number;
      };
    };
  }> {
    try {
      const response = await axios.post(`${this.baseURL}/backtest`, {
        symbol,
        startDate,
        endDate,
        timeframe
      });
      return response.data;
    } catch (error) {
      console.error('Error running backtest:', error);
      throw error;
    }
  }
}

export default AIAnalysisService;
