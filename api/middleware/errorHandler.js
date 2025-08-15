const fs = require('fs');
const path = require('path');

// Rate limiting storage (in production, use Redis or similar)
const rateLimitStore = new Map();

/**
 * Rate limiting middleware for API routes
 */
function rateLimit(windowMs = 60000, max = 100, keyGenerator = null) {
  return (req, res, next) => {
    const key = keyGenerator ? keyGenerator(req) : req.ip;
    const now = Date.now();
    const windowStart = now - windowMs;

    // Clean up old entries
    if (rateLimitStore.has(key)) {
      const requests = rateLimitStore.get(key).filter(timestamp => timestamp > windowStart);
      rateLimitStore.set(key, requests);
    } else {
      rateLimitStore.set(key, []);
    }

    const requests = rateLimitStore.get(key);
    
    if (requests.length >= max) {
      return res.status(429).json({
        error: 'Rate limit exceeded',
        message: `Maximum ${max} requests per ${windowMs / 1000} seconds`,
        retryAfter: Math.ceil((requests[0] + windowMs - now) / 1000)
      });
    }

    // Add current request
    requests.push(now);
    rateLimitStore.set(key, requests);
    
    // Add rate limit headers
    res.set({
      'X-RateLimit-Limit': max,
      'X-RateLimit-Remaining': Math.max(0, max - requests.length),
      'X-RateLimit-Reset': new Date(now + windowMs).toISOString()
    });

    next();
  };
}

/**
 * API-specific rate limiting for external API calls
 */
function apiRateLimit(apiName, requestsPerMinute = 60) {
  return rateLimit(60000, requestsPerMinute, (req) => `${apiName}-${req.ip}`);
}

/**
 * Error logging utility
 */
function logError(error, req = null, additionalInfo = {}) {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    error: {
      message: error.message,
      stack: error.stack,
      name: error.name
    },
    request: req ? {
      method: req.method,
      url: req.url,
      headers: req.headers,
      params: req.params,
      query: req.query,
      ip: req.ip
    } : null,
    additionalInfo
  };

  // Log to console
  console.error('API Error:', JSON.stringify(logEntry, null, 2));

  // Optionally log to file (enable in production)
  if (process.env.NODE_ENV === 'production') {
    const logPath = path.join(__dirname, '../logs');
    if (!fs.existsSync(logPath)) {
      fs.mkdirSync(logPath, { recursive: true });
    }
    
    const logFile = path.join(logPath, `error-${new Date().toISOString().split('T')[0]}.log`);
    fs.appendFileSync(logFile, JSON.stringify(logEntry) + '\n');
  }
}

/**
 * Enhanced error handling middleware
 */
function errorHandler(err, req, res, next) {
  // Log the error
  logError(err, req);

  // Default error response
  let statusCode = 500;
  let errorResponse = {
    error: 'Internal Server Error',
    message: 'An unexpected error occurred',
    timestamp: new Date().toISOString(),
    requestId: req.headers['x-request-id'] || `req-${Date.now()}`
  };

  // Handle specific error types
  if (err.name === 'ValidationError') {
    statusCode = 400;
    errorResponse.error = 'Validation Error';
    errorResponse.message = err.message;
  } else if (err.name === 'UnauthorizedError') {
    statusCode = 401;
    errorResponse.error = 'Unauthorized';
    errorResponse.message = 'Invalid or missing authentication';
  } else if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND') {
    statusCode = 503;
    errorResponse.error = 'Service Unavailable';
    errorResponse.message = 'External service temporarily unavailable';
  } else if (err.response && err.response.status) {
    // Axios error
    statusCode = err.response.status;
    errorResponse.error = 'External API Error';
    errorResponse.message = err.response.data?.message || 'External API request failed';
  }

  // Don't expose internal errors in production
  if (process.env.NODE_ENV === 'production' && statusCode === 500) {
    errorResponse.message = 'An unexpected error occurred';
    delete errorResponse.stack;
  } else if (process.env.NODE_ENV !== 'production') {
    errorResponse.stack = err.stack;
  }

  res.status(statusCode).json(errorResponse);
}

/**
 * Async error wrapper for route handlers
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * API health check endpoint
 */
function healthCheck(req, res) {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    environment: process.env.NODE_ENV || 'development'
  };

  res.json(health);
}

/**
 * Request timeout middleware
 */
function requestTimeout(timeoutMs = 30000) {
  return (req, res, next) => {
    const timeout = setTimeout(() => {
      if (!res.headersSent) {
        res.status(408).json({
          error: 'Request Timeout',
          message: `Request took longer than ${timeoutMs}ms`,
          timestamp: new Date().toISOString()
        });
      }
    }, timeoutMs);

    res.on('finish', () => clearTimeout(timeout));
    res.on('close', () => clearTimeout(timeout));

    next();
  };
}

/**
 * CORS with error handling
 */
function corsHandler(req, res, next) {
  res.header('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-API-Key');
  res.header('Access-Control-Allow-Credentials', 'true');

  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
}

/**
 * API metrics collection
 */
const apiMetrics = {
  requests: 0,
  errors: 0,
  responseTime: [],
  endpoints: new Map()
};

function metricsCollector(req, res, next) {
  const startTime = Date.now();
  apiMetrics.requests++;

  const originalSend = res.send;
  res.send = function(data) {
    const responseTime = Date.now() - startTime;
    apiMetrics.responseTime.push(responseTime);
    
    // Keep only last 1000 response times
    if (apiMetrics.responseTime.length > 1000) {
      apiMetrics.responseTime = apiMetrics.responseTime.slice(-1000);
    }

    const endpoint = `${req.method} ${req.route?.path || req.path}`;
    const endpointMetrics = apiMetrics.endpoints.get(endpoint) || { count: 0, avgResponseTime: 0 };
    endpointMetrics.count++;
    endpointMetrics.avgResponseTime = (endpointMetrics.avgResponseTime * (endpointMetrics.count - 1) + responseTime) / endpointMetrics.count;
    apiMetrics.endpoints.set(endpoint, endpointMetrics);

    if (res.statusCode >= 400) {
      apiMetrics.errors++;
    }

    originalSend.call(this, data);
  };

  next();
}

/**
 * Get API metrics
 */
function getMetrics(req, res) {
  const avgResponseTime = apiMetrics.responseTime.length > 0 
    ? apiMetrics.responseTime.reduce((a, b) => a + b, 0) / apiMetrics.responseTime.length 
    : 0;

  res.json({
    totalRequests: apiMetrics.requests,
    totalErrors: apiMetrics.errors,
    errorRate: apiMetrics.requests > 0 ? (apiMetrics.errors / apiMetrics.requests * 100).toFixed(2) + '%' : '0%',
    averageResponseTime: Math.round(avgResponseTime) + 'ms',
    endpoints: Object.fromEntries(apiMetrics.endpoints),
    timestamp: new Date().toISOString()
  });
}

module.exports = {
  rateLimit,
  apiRateLimit,
  errorHandler,
  asyncHandler,
  logError,
  healthCheck,
  requestTimeout,
  corsHandler,
  metricsCollector,
  getMetrics
};
