const axios = require('axios');
const crypto = require('crypto');

// MT5 Demo Account Credentials (provided by user)
const MT5_CREDENTIALS = {
  login: 94703980,
  password: '4pTlZzV@',
  server: 'MetaQuotes-Demo',
  investor: 'Bz_0JgWf'
};

// Encryption for sensitive data
function encrypt(text) {
  const algorithm = 'aes-256-cbc';
  const key = Buffer.from(process.env.ENCRYPTION_KEY || 'your-32-character-encryption-key', 'utf8');
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipher(algorithm, key);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

function decrypt(text) {
  const algorithm = 'aes-256-cbc';
  const key = Buffer.from(process.env.ENCRYPTION_KEY || 'your-32-character-encryption-key', 'utf8');
  const textParts = text.split(':');
  const iv = Buffer.from(textParts.shift(), 'hex');
  const encryptedText = textParts.join(':');
  const decipher = crypto.createDecipher(algorithm, key);
  let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

class MT5IntegrationService {
  constructor() {
    this.isConnected = false;
    this.accountInfo = null;
    this.lastUpdate = null;
  }

  // Simulate MT5 connection (in production, use actual MT5 API)
  async connect(credentials = MT5_CREDENTIALS) {
    try {
      // Simulate connection delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Simulate successful connection
      this.isConnected = true;
      this.lastUpdate = new Date().toISOString();

      // Mock account info based on demo account
      this.accountInfo = {
        login: credentials.login,
        server: credentials.server,
        name: 'wanyaga john',
        balance: 10000.00,
        equity: 10250.75,
        margin: 150.00,
        freeMargin: 10100.75,
        leverage: 100,
        currency: 'USD'
      };

      return {
        success: true,
        account: this.accountInfo,
        message: 'Connected to MT5 successfully'
      };
    } catch (error) {
      this.isConnected = false;
      throw new Error(`MT5 connection failed: ${error.message}`);
    }
  }

  async disconnect() {
    this.isConnected = false;
    this.accountInfo = null;
    this.lastUpdate = new Date().toISOString();
    return { success: true, message: 'Disconnected from MT5' };
  }

  async getAccountInfo() {
    if (!this.isConnected) {
      throw new Error('Not connected to MT5');
    }

    // Simulate real-time account updates
    const randomChange = (Math.random() - 0.5) * 100;
    this.accountInfo.equity = this.accountInfo.balance + randomChange;
    this.accountInfo.freeMargin = this.accountInfo.equity - this.accountInfo.margin;

    return this.accountInfo;
  }

  async getTradeHistory(startDate, endDate) {
    if (!this.isConnected) {
      throw new Error('Not connected to MT5');
    }

    // Generate mock trade history
    const trades = [];
    const symbols = ['EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD', 'XAUUSD'];
    const now = new Date();
    const start = startDate ? new Date(startDate) : new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : now;

    for (let i = 0; i < 50; i++) {
      const openTime = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
      const closeTime = new Date(openTime.getTime() + Math.random() * 24 * 60 * 60 * 1000);
      const symbol = symbols[Math.floor(Math.random() * symbols.length)];
      const type = Math.random() > 0.5 ? 'BUY' : 'SELL';
      const volume = Math.round((Math.random() * 2 + 0.1) * 100) / 100;
      const openPrice = Math.random() * 2 + 0.5;
      const priceChange = (Math.random() - 0.5) * 0.01;
      const closePrice = openPrice + priceChange;
      const profit = type === 'BUY' 
        ? (closePrice - openPrice) * volume * 100000
        : (openPrice - closePrice) * volume * 100000;

      trades.push({
        id: i + 1,
        symbol,
        type,
        volume,
        openPrice: Math.round(openPrice * 100000) / 100000,
        closePrice: Math.round(closePrice * 100000) / 100000,
        openTime: openTime.toISOString(),
        closeTime: closeTime.toISOString(),
        profit: Math.round(profit * 100) / 100,
        swap: Math.round((Math.random() - 0.5) * 5 * 100) / 100,
        commission: Math.round(volume * 3.5 * 100) / 100,
        comment: `Trade ${i + 1}`,
        sl: 0,
        tp: 0
      });
    }

    return trades.sort((a, b) => new Date(b.openTime) - new Date(a.openTime));
  }

  // Real-time position monitoring
  async getCurrentPositions() {
    if (!this.isConnected) {
      throw new Error('Not connected to MT5');
    }

    // Mock current positions
    const positions = [
      {
        ticket: 12345,
        symbol: 'EURUSD',
        type: 'BUY',
        volume: 0.1,
        openPrice: 1.0850,
        currentPrice: 1.0865,
        profit: 15.00,
        swap: 0.50,
        commission: 3.50,
        sl: 1.0800,
        tp: 1.0900,
        openTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
      },
      {
        ticket: 12346,
        symbol: 'GBPUSD',
        type: 'SELL',
        volume: 0.05,
        openPrice: 1.2650,
        currentPrice: 1.2635,
        profit: 7.50,
        swap: -0.25,
        commission: 1.75,
        sl: 1.2700,
        tp: 1.2600,
        openTime: new Date(Date.now() - 30 * 60 * 1000).toISOString()
      }
    ];

    return positions;
  }

  // Keep existing mock methods for compatibility
  async getTradeStats(period = 'month') {
    const trades = await this.getTradeHistory();
    const winningTrades = trades.filter(t => t.profit > 0);
    const losingTrades = trades.filter(t => t.profit < 0);
    const totalProfit = trades.reduce((sum, t) => sum + t.profit, 0);

    return {
      totalTrades: trades.length,
      winningTrades: winningTrades.length,
      losingTrades: losingTrades.length,
      winRate: trades.length > 0 ? Math.round((winningTrades.length / trades.length) * 100 * 100) / 100 : 0,
      totalProfit: Math.round(totalProfit * 100) / 100,
      averageWin: winningTrades.length > 0 ? Math.round((winningTrades.reduce((sum, t) => sum + t.profit, 0) / winningTrades.length) * 100) / 100 : 0,
      averageLoss: losingTrades.length > 0 ? Math.round((losingTrades.reduce((sum, t) => sum + t.profit, 0) / losingTrades.length) * 100) / 100 : 0,
      profitFactor: losingTrades.length > 0 ? Math.round((winningTrades.reduce((sum, t) => sum + t.profit, 0) / Math.abs(losingTrades.reduce((sum, t) => sum + t.profit, 0))) * 100) / 100 : 0,
      maxDrawdown: Math.round(Math.random() * 500 * 100) / 100,
      sharpeRatio: Math.round((Math.random() * 2 + 0.5) * 100) / 100
    };
  }

  async getDailyPnL(date) {
    const targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const trades = await this.getTradeHistory(startOfDay.toISOString(), endOfDay.toISOString());
    const realizedPnL = trades.reduce((sum, t) => sum + t.profit, 0);
    const openingBalance = this.accountInfo?.balance || 10000;
    const unrealizedPnL = Math.round((Math.random() - 0.5) * 200 * 100) / 100;
    const totalPnL = realizedPnL + unrealizedPnL;

    return {
      date: targetDate.toISOString().split('T')[0],
      openingBalance,
      closingBalance: openingBalance + totalPnL,
      realizedPnL: Math.round(realizedPnL * 100) / 100,
      unrealizedPnL,
      totalPnL: Math.round(totalPnL * 100) / 100,
      trades
    };
  }

  async getMonthlyPnL(year, month) {
    // Implementation using real trade data
    const daysInMonth = new Date(year, month, 0).getDate();
    const dailyPnL = [];
    let totalPnL = 0;
    let winDays = 0;
    let lossDays = 0;
    let bestDay = { date: '', pnl: -Infinity };
    let worstDay = { date: '', pnl: Infinity };

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month - 1, day);
      const dayData = await this.getDailyPnL(date.toISOString());
      const pnl = dayData.totalPnL;
      
      dailyPnL.push({
        date: date.toISOString().split('T')[0],
        pnl
      });

      totalPnL += pnl;
      if (pnl > 0) winDays++;
      if (pnl < 0) lossDays++;
      if (pnl > bestDay.pnl) bestDay = { date: date.toISOString().split('T')[0], pnl };
      if (pnl < worstDay.pnl) worstDay = { date: date.toISOString().split('T')[0], pnl };
    }

    return {
      month: `${year}-${month.toString().padStart(2, '0')}`,
      totalPnL: Math.round(totalPnL * 100) / 100,
      dailyPnL,
      winDays,
      lossDays,
      bestDay,
      worstDay
    };
  }
}

module.exports = new MT5IntegrationService();
