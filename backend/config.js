require('dotenv').config();

const parseBoolean = (value, defaultValue) => {
  if (value === undefined || value === null || value === '') return defaultValue;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
};

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

const defaultOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'https://8va-tarea-react-next-js.vercel.app',
];

const allowedOrigins = (process.env.ALLOWED_ORIGINS || defaultOrigins.join(','))
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const config = {
  nodeEnv,
  isProduction,
  port: Number(process.env.PORT) || 5001,
  databaseUrl: process.env.DATABASE_URL || '',
  dbSsl: parseBoolean(process.env.DB_SSL, isProduction),
  dbSslRejectUnauthorized: parseBoolean(process.env.DB_SSL_REJECT_UNAUTHORIZED, false),
  dbConnectionTimeoutMs: Number(process.env.DB_CONNECTION_TIMEOUT_MS) || 10000,
  dbQueryTimeoutMs: Number(process.env.DB_QUERY_TIMEOUT_MS) || 10000,
  dbPoolMax: Number(process.env.DB_POOL_MAX) || 10,
  allowedOrigins,
  apiKey: (process.env.API_KEY || '').trim(),
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60000,
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX) || 120,
};

module.exports = config;
