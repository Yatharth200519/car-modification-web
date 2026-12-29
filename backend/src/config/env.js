import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '../../');
const envPath = path.join(backendRoot, '.env');
const envExamplePath = path.join(backendRoot, '.env.example');

// Auto-generate /backend/.env if missing from .env.example with secure random JWT_SECRET
if (!fs.existsSync(envPath)) {
  try {
    const randomSecret = crypto.randomBytes(32).toString('hex');
    let template = '';
    if (fs.existsSync(envExamplePath)) {
      template = fs.readFileSync(envExamplePath, 'utf8');
      template = template.replace(
        /JWT_SECRET=.*/,
        `JWT_SECRET=${randomSecret}`
      );
    } else {
      template = `PORT=5000\nNODE_ENV=development\nJWT_SECRET=${randomSecret}\nCLIENT_URL=http://localhost:5173\n`;
    }
    fs.writeFileSync(envPath, template, 'utf8');
    console.log('[Security] 🛡️ Auto-generated /backend/.env with high-entropy JWT secret');
  } catch (err) {
    console.warn('[Security] Could not auto-generate .env file:', err.message);
  }
}

dotenv.config({ path: envPath });

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'fallback_dev_jwt_secret_key_needs_override_in_prod_123',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  isProd: process.env.NODE_ENV === 'production'
};

