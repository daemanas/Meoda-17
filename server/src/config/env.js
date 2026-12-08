const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const bool = (value, fallback = false) => {
  if (value === undefined || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
};

const list = (value, fallback) =>
  (value || fallback)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

const jwtSecret = process.env.JWT_SECRET;
if (isProd && (!jwtSecret || jwtSecret.length < 32)) {
  throw new Error('JWT_SECRET must be set to a long random string in production.');
}

const env = {
  nodeEnv,
  isProd,
  port: Number(process.env.PORT || 5000),
  clientOrigins: list(process.env.CLIENT_ORIGIN, 'http://localhost:5173'),
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/meoda17',
  jwt: {
    secret: jwtSecret || 'dev_meoda17_secret_change_me_please',
    userExpires: process.env.JWT_USER_EXPIRES || '7d',
    adminExpires: process.env.JWT_ADMIN_EXPIRES || '1d',
    gameExpires: process.env.JWT_GAME_EXPIRES || '30m',
  },
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS || 12),
  requireEmailVerification: bool(process.env.REQUIRE_EMAIL_VERIFICATION, true),
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    secure: bool(process.env.SMTP_SECURE, false),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.MAIL_FROM || 'MEODA-17 <no-reply@meoda17.local>',
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  seed: {
    name: process.env.SEED_SUPERADMIN_NAME || 'Super Admin',
    email: process.env.SEED_SUPERADMIN_EMAIL || 'admin@meoda17.local',
    password: process.env.SEED_SUPERADMIN_PASSWORD || '',
  },
};

env.cloudinary.enabled = Boolean(
  env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret
);
env.smtp.enabled = Boolean(env.smtp.host && env.smtp.user);

module.exports = env;
