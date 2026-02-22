import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createProxyMiddleware } from 'http-proxy-middleware';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret_ride_key';

// 1. Global Rate Limiter (100 reqs/min)
const globalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// 2. Brute-force protection for Auth (5 reqs/min)
const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { error: 'Too many auth attempts. Please wait 1 minute.' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(cors());
app.use(express.json());
app.use(globalLimiter);

import axios from 'axios';

// Public health checks
app.get('/health', (req, res) => {
  res.json({ status: 'api-gateway is healthy' });
});

app.get('/health/all', async (req, res) => {
  const services = [
    { name: 'user-service', url: `${USER_SERVICE_URL}/health` },
    { name: 'ride-service', url: `${RIDE_SERVICE_URL}/health` },
    { name: 'location-service', url: `${LOCATION_SERVICE_URL}/health` },
    { name: 'payment-service', url: `${PAYMENT_SERVICE_URL}/health` },
    { name: 'notification-service', url: `http://notification-service:3005/health` },
    { name: 'pricing-service', url: `${PRICING_SERVICE_URL}/health` },
  ];

  const results = await Promise.all(
    services.map(async (s) => {
      try {
        const start = Date.now();
        await axios.get(s.url, { timeout: 2000 });
        return { name: s.name, status: 'UP', latency: `${Date.now() - start}ms` };
      } catch (err) {
        return { name: s.name, status: 'DOWN', latency: 'N/A' };
      }
    }),
  );

  res.json({
    gateway: 'UP',
    timestamp: new Date().toISOString(),
    services: results,
  });
});

import { Request, Response, NextFunction } from 'express';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

// Authentication Middleware
const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Authentication required' });

  jwt.verify(token, JWT_SECRET, (err: jwt.VerifyErrors | null, user: unknown) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    req.user = user as AuthenticatedRequest['user'];
    next();
  });
};

// Service Registry (via Env Vars)
const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://localhost:3001';
const RIDE_SERVICE_URL = process.env.RIDE_SERVICE_URL || 'http://localhost:3002';
const LOCATION_SERVICE_URL = process.env.LOCATION_SERVICE_URL || 'http://localhost:3003';
const PAYMENT_SERVICE_URL = process.env.PAYMENT_SERVICE_URL || 'http://localhost:3004';
const PRICING_SERVICE_URL = process.env.PRICING_SERVICE_URL || 'http://localhost:3006';

// Public Routes (Auth) with Rate Limiting
app.use(
  '/users/register',
  authLimiter,
  createProxyMiddleware({ target: USER_SERVICE_URL, changeOrigin: true }),
);
app.use(
  '/users/login',
  authLimiter,
  createProxyMiddleware({ target: USER_SERVICE_URL, changeOrigin: true }),
);

// Protected Routes
app.use(
  '/users',
  authenticateToken,
  createProxyMiddleware({ target: USER_SERVICE_URL, changeOrigin: true }),
);
app.use(
  '/rides',
  authenticateToken,
  createProxyMiddleware({ target: RIDE_SERVICE_URL, changeOrigin: true }),
);
app.use(
  '/location',
  authenticateToken,
  createProxyMiddleware({ target: LOCATION_SERVICE_URL, changeOrigin: true }),
);
app.use(
  '/payments',
  authenticateToken,
  createProxyMiddleware({ target: PAYMENT_SERVICE_URL, changeOrigin: true }),
);
app.use(
  '/pricing',
  authenticateToken,
  createProxyMiddleware({ target: PRICING_SERVICE_URL, changeOrigin: true }),
);

app.listen(port, () => {
  console.log(`API Gateway running on port ${port}`);
});
