const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const { 
  errorHandler, 
  requestTimeout, 
  corsHandler, 
  metricsCollector, 
  healthCheck, 
  getMetrics,
  rateLimit 
} = require('./middleware/errorHandler');

const app = express();

// Apply middleware in order
app.use(requestTimeout(30000)); // 30 second timeout
app.use(corsHandler);
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(metricsCollector);

// Global rate limiting (adjust as needed)
app.use(rateLimit(60000, 1000)); // 1000 requests per minute

// Health check endpoint
app.get('/health', healthCheck);
app.get('/metrics', getMetrics);

// Routes
app.use('/api/news', require('./routes/news'));
app.use('/api/pnl', require('./routes/pnl'));
app.use('/api/market', require('./routes/market'));
app.use('/api/signals', require('./routes/signals'));
app.use('/api/mt5', require('./routes/mt5'));
app.use('/api/analysis', require('./routes/analysis'));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

io.on('connection', (socket) => {
  socket.on('subscribe_market', (symbols) => {
    (symbols || []).forEach((s) => socket.join(`market_${s}`));
  });
  socket.on('subscribe_signals', () => socket.join('signals'));
  socket.on('subscribe_news', () => socket.join('news'));
});

setInterval(() => {
  io.to('market_EURUSD').emit('price_update', {
    type: 'price_update',
    symbol: 'EURUSD',
    bid: 1.0869,
    ask: 1.0871,
    last: 1.087,
    timestamp: new Date().toISOString(),
  });
}, 1000);

// Error handling middleware (must be last)
app.use(errorHandler);

const port = process.env.API_PORT || 4000;
server.listen(port, () => {
  console.log(`🚀 API server listening on port ${port}`);
  console.log(`📊 Health check available at http://localhost:${port}/health`);
  console.log(`📈 Metrics available at http://localhost:${port}/metrics`);
});


