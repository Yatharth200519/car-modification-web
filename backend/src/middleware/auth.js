import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { db } from '../models/db.js';

export async function requireAuth(req, res, next) {
  try {
    let token = null;

    // 1. Try reading from HttpOnly cookie first (XSS-safe)
    if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }
    // 2. Fallback to Authorization: Bearer <token> header
    else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in to your garage account.'
      });
    }

    const decoded = jwt.verify(token, config.jwtSecret);
    const user = await db.findOne('users', u => u.id === decoded.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid session or user no longer exists.'
      });
    }

    // Attach sanitized user to request
    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone || '',
      preferredLanguage: user.preferredLanguage || 'en',
      createdAt: user.createdAt
    };

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Session expired. Please sign in again.'
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Invalid or forged authentication token.'
    });
  }
}

export async function optionalAuth(req, res, next) {
  try {
    let token = null;
    if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      const decoded = jwt.verify(token, config.jwtSecret);
      const user = await db.findOne('users', u => u.id === decoded.userId);
      if (user) {
        req.user = {
          id: user.id,
          email: user.email,
          name: user.name,
          phone: user.phone || '',
          preferredLanguage: user.preferredLanguage || 'en'
        };
      }
    }
  } catch {
    // Graceful fallback for optional auth
    req.user = null;
  }
  next();
}
