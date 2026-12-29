import express from 'express';
import cookieParser from 'cookie-parser';
import { config } from './config/env.js';
import { helmetMiddleware, corsMiddleware, sanitizePayloads, generalApiLimiter } from './middleware/security.js';
import { centralizedErrorHandler, notFoundHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import carRoutes from './routes/carRoutes.js';
import buildRoutes from './routes/buildRoutes.js';
import estimateRoutes from './routes/estimateRoutes.js';
import translationRoutes from './routes/translationRoutes.js';

const app = express();

// Security HTTP headers
app.use(helmetMiddleware);

// Strict CORS
app.use(corsMiddleware);

// Cookie Parser
app.use(cookieParser());

// Payload size limiting & JSON parser (prevent memory overload / DOS)
app.use(express.json({ limit: '50kb' }));
app.use(express.urlencoded({ extended: true, limit: '50kb' }));

// Strip dangerous Prototype Pollution keys (__proto__, constructor)
app.use(sanitizePayloads);

// General rate limiter on all /api routes
app.use('/api', generalApiLimiter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ONLINE',
    service: '3D Indian Car Customizer & Modification Studio API',
    version: '1.0.0',
    environment: config.nodeEnv,
    timestamp: new Date().toISOString()
  });
});

// Mount modular API routes
app.use('/api/auth', authRoutes);
app.use('/api/cars', carRoutes);
app.use('/api/builds', buildRoutes);
app.use('/api/estimate', estimateRoutes);
app.use('/api/translations', translationRoutes);

// 404 Handler for undefined routes
app.use(notFoundHandler);

// Centralized safe error handler (no stack trace leak in prod)
app.use(centralizedErrorHandler);

// Start server
if (process.env.NODE_ENV !== 'test') {
  app.listen(config.port, () => {
    console.log(`=======================================================`);
    console.log(` 🚀 3D Indian Car Studio API running on port ${config.port}`);
    console.log(` 🛡️  Mode: ${config.nodeEnv} | Helmet, CORS & Rate Limits active`);
    console.log(` 🇮🇳 22 Indian Languages + English Localization Ready`);
    console.log(`=======================================================`);
  });
}

export default app;
