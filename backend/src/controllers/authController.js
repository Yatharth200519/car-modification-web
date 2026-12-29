import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../models/db.js';
import { config } from '../config/env.js';

const COOKIE_NAME = 'token';
const BCRYPT_SALT_ROUNDS = 12; // Exceeds/meets >= 12 rounds requirement

function generateAuthToken(userId) {
  return jwt.sign({ userId }, config.jwtSecret, { expiresIn: '7d' });
}

function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: config.isProd, // true in HTTPS production, false in local dev
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
}

export async function register(req, res, next) {
  try {
    const { name, email, password, phone, preferredLanguage } = req.body;

    // Check if user already exists
    const existing = await db.findOne('users', u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists. Please sign in.'
      });
    }

    // Hash password with bcryptjs salt rounds >= 12
    const hashedPassword = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

    const newUser = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone ? phone.trim() : '',
      password: hashedPassword,
      preferredLanguage: preferredLanguage || 'en',
      createdAt: new Date().toISOString()
    };

    await db.insert('users', newUser);

    // Issue JWT & HttpOnly cookie
    const token = generateAuthToken(newUser.id);
    setAuthCookie(res, token);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully! Welcome to Indian 3D Garage Studio.',
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        preferredLanguage: newUser.preferredLanguage,
        createdAt: newUser.createdAt
      },
      token // Provided for non-cookie clients if necessary
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await db.findOne('users', u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please verify your email and password.'
      });
    }

    // Compare with bcrypt
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please verify your email and password.'
      });
    }

    // Issue JWT & HttpOnly cookie
    const token = generateAuthToken(user.id);
    setAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      message: 'Authentication successful. Studio garage unlocked.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        preferredLanguage: user.preferredLanguage || 'en',
        createdAt: user.createdAt
      },
      token
    });
  } catch (err) {
    next(err);
  }
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: config.isProd,
    sameSite: 'strict'
  });

  return res.status(200).json({
    success: true,
    message: 'Successfully signed out from your garage session.'
  });
}

export function getMe(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user
  });
}
