import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { envConfig } from './config/env.config.js';
import { globalRateLimiter } from './middlewares/rateLimiter.middleware.js';
import { sanitizeMiddleware } from './middlewares/sanitize.middleware.js';
import { errorHandler } from './middlewares/error.middleware.js';
import { ApiResponse } from './utils/apiResponse.js';
import { HTTP_STATUS } from './constants/http.constants.js';

import authRoutes from './routes/auth.routes.js';
import investmentRoutes from './routes/investment.routes.js';
import walletRoutes from './routes/wallet.routes.js';
import referralRoutes from './routes/referral.routes.js';
import adminRoutes from './routes/admin.routes.js';

const app = express();

// Security HTTP headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: envConfig.corsOrigin,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Body parser
app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: true, limit: '16kb' }));

// Sanitize MongoDB inputs against NoSQL Injection
app.use(sanitizeMiddleware());

// Rate Limiting
app.use('/api', globalRateLimiter);

// Health check endpoint
app.get('/health', (req, res) => {
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, { uptime: process.uptime() }, 'Server is healthy'));
});

// API v1 Routes
app.get('/api/v1', (req, res) => {
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Enterprise ROI & Referral API v1.0'));
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/investments', investmentRoutes);
app.use('/api/v1/wallet', walletRoutes);
app.use('/api/v1/referrals', referralRoutes);
app.use('/api/v1/admin', adminRoutes);

// Centralized error handling middleware
app.use(errorHandler);

export default app;
