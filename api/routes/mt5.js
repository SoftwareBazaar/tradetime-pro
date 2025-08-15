const express = require('express');
const router = express.Router();
// Simple async handler for MT5 routes
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
const mt5Service = require('../services/mt5Integration');

// Connect to MT5
router.post('/connect', asyncHandler(async (req, res) => {
  console.log('🔌 MT5 Connect request received:', req.body);
  
  const { login, password, server } = req.body;
  
  const credentials = {
    login: login || 94703980,
    password: password || '4pTlZzV@',
    server: server || 'MetaQuotes-Demo'
  };

  console.log('📡 Connecting with credentials:', { ...credentials, password: '***' });
  
  try {
    const result = await mt5Service.connect(credentials);
    console.log('✅ MT5 connection successful:', result);
    res.json(result);
  } catch (error) {
    console.error('❌ MT5 connection failed:', error.message);
    res.status(500).json({ 
      success: false, 
      error: error.message,
      message: 'Failed to connect to MT5'
    });
  }
}));

// Disconnect from MT5
router.post('/disconnect', asyncHandler(async (req, res) => {
  const result = await mt5Service.disconnect();
  res.json(result);
}));

// Get account information
router.get('/account-info', asyncHandler(async (req, res) => {
  const accountInfo = await mt5Service.getAccountInfo();
  res.json(accountInfo);
}));

// Get trade history
router.get('/trades', asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const trades = await mt5Service.getTradeHistory(startDate, endDate);
  res.json(trades);
}));

// Get trade statistics
router.get('/trade-stats', asyncHandler(async (req, res) => {
  const { period } = req.query;
  const stats = await mt5Service.getTradeStats(period);
  res.json(stats);
}));

// Get daily PnL
router.get('/daily-pnl', asyncHandler(async (req, res) => {
  const { date } = req.query;
  const pnlData = await mt5Service.getDailyPnL(date);
  res.json(pnlData);
}));

// Get monthly PnL
router.get('/monthly-pnl', asyncHandler(async (req, res) => {
  const { year, month } = req.query;
  
  if (!year || !month) {
    return res.status(400).json({ 
      error: 'Year and month parameters are required' 
    });
  }

  const pnlData = await mt5Service.getMonthlyPnL(
    parseInt(year), 
    parseInt(month)
  );
  res.json(pnlData);
}));

// Get current positions
router.get('/positions', asyncHandler(async (req, res) => {
  const positions = await mt5Service.getCurrentPositions();
  res.json(positions);
}));

// Health check for MT5 connection
router.get('/status', asyncHandler(async (req, res) => {
  res.json({
    isConnected: mt5Service.isConnected,
    lastUpdate: mt5Service.lastUpdate,
    accountInfo: mt5Service.accountInfo
  });
}));

// Real-time stream endpoint (Server-Sent Events)
router.get('/stream', asyncHandler(async (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Cache-Control'
  });

  // Send initial connection message
  res.write(`data: ${JSON.stringify({ 
    type: 'connected', 
    timestamp: new Date().toISOString() 
  })}\n\n`);

  // Send updates every 5 seconds
  const interval = setInterval(async () => {
    try {
      if (mt5Service.isConnected) {
        const accountInfo = await mt5Service.getAccountInfo();
        const positions = await mt5Service.getCurrentPositions();
        
        res.write(`data: ${JSON.stringify({
          type: 'update',
          timestamp: new Date().toISOString(),
          accountInfo,
          positions
        })}\n\n`);
      }
    } catch (error) {
      res.write(`data: ${JSON.stringify({
        type: 'error',
        timestamp: new Date().toISOString(),
        error: error.message
      })}\n\n`);
    }
  }, 5000);

  // Clean up on client disconnect
  req.on('close', () => {
    clearInterval(interval);
  });
}));

module.exports = router;
