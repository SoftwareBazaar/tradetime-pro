import axios from 'axios';

export interface MT5Account {
  login: number;
  server: string;
  name: string;
  balance: number;
  equity: number;
  margin: number;
  freeMargin: number;
  leverage: number;
  currency: string;
}

export interface MT5Trade {
  id: number;
  symbol: string;
  type: 'BUY' | 'SELL';
  volume: number;
  openPrice: number;
  closePrice?: number;
  openTime: string;
  closeTime?: string;
  profit: number;
  swap: number;
  commission: number;
  comment: string;
  sl: number;
  tp: number;
}

export interface MT5TradeStats {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  totalProfit: number;
  averageWin: number;
  averageLoss: number;
  profitFactor: number;
  maxDrawdown: number;
  sharpeRatio: number;
}

export interface MT5Connection {
  isConnected: boolean;
  account: MT5Account | null;
  lastUpdate: string;
  error?: string;
}

class MT5Service {
  private static instance: MT5Service;
  private connection: MT5Connection = {
    isConnected: false,
    account: null,
    lastUpdate: new Date().toISOString()
  };

  static getInstance(): MT5Service {
    if (!MT5Service.instance) {
      MT5Service.instance = new MT5Service();
    }
    return MT5Service.instance;
  }

  async connect(credentials: {
    login: number;
    password: string;
    server: string;
  }): Promise<MT5Connection> {
    try {
      const response = await axios.post('/api/mt5/connect', credentials);
      this.connection = {
        isConnected: true,
        account: response.data.account,
        lastUpdate: new Date().toISOString()
      };
      return this.connection;
    } catch (error: any) {
      this.connection = {
        isConnected: false,
        account: null,
        lastUpdate: new Date().toISOString(),
        error: error.message
      };
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    try {
      await axios.post('/api/mt5/disconnect');
      this.connection = {
        isConnected: false,
        account: null,
        lastUpdate: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error disconnecting from MT5:', error);
    }
  }

  async getAccountInfo(): Promise<MT5Account> {
    try {
      const response = await axios.get('/api/mt5/account-info');
      return response.data;
    } catch (error) {
      console.error('Error fetching account info:', error);
      throw error;
    }
  }

  async getTradeHistory(
    startDate?: string,
    endDate?: string
  ): Promise<MT5Trade[]> {
    try {
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const response = await axios.get(`/api/mt5/trades?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching trade history:', error);
      throw error;
    }
  }

  async getTradeStats(period?: string): Promise<MT5TradeStats> {
    try {
      const params = period ? `?period=${period}` : '';
      const response = await axios.get(`/api/mt5/trade-stats${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching trade stats:', error);
      throw error;
    }
  }

  async getDailyPnL(date?: string): Promise<{
    date: string;
    openingBalance: number;
    closingBalance: number;
    realizedPnL: number;
    unrealizedPnL: number;
    totalPnL: number;
    trades: MT5Trade[];
  }> {
    try {
      const params = date ? `?date=${date}` : '';
      const response = await axios.get(`/api/mt5/daily-pnl${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching daily PnL:', error);
      throw error;
    }
  }

  async getMonthlyPnL(year: number, month: number): Promise<{
    month: string;
    totalPnL: number;
    dailyPnL: { date: string; pnl: number }[];
    winDays: number;
    lossDays: number;
    bestDay: { date: string; pnl: number };
    worstDay: { date: string; pnl: number };
  }> {
    try {
      const response = await axios.get(`/api/mt5/monthly-pnl?year=${year}&month=${month}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching monthly PnL:', error);
      throw error;
    }
  }

  getConnection(): MT5Connection {
    return this.connection;
  }

  // Real-time updates via WebSocket
  subscribeToUpdates(callback: (data: any) => void): () => void {
    // This will be implemented with socket.io for real-time updates
    const eventSource = new EventSource('/api/mt5/stream');
    
    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        callback(data);
      } catch (error) {
        console.error('Error parsing MT5 stream data:', error);
      }
    };

    eventSource.onerror = (error) => {
      console.error('MT5 stream error:', error);
    };

    return () => {
      eventSource.close();
    };
  }
}

export default MT5Service;
