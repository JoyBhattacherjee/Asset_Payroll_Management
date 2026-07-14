require('dotenv').config();

/**
 * Centralised, validated configuration object.
 * Reading process.env in exactly one place makes the rest of the code
 * environment-agnostic and easy to test.
 */

const toInt = (val, fallback) => {
  const n = parseInt(val, 10);
  return Number.isNaN(n) ? fallback : n;
};

const config = {
  env: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
  port: toInt(process.env.PORT, 5000),
  apiPrefix: process.env.API_PREFIX || '/api/v1',

  db: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/asset_payroll_db',
  },

  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || 'dev_access_secret_change_me',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret_change_me',
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  security: {
    saltRounds: toInt(process.env.BCRYPT_SALT_ROUNDS, 10),
    rateLimit: {
      windowMs: toInt(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
      max: toInt(process.env.RATE_LIMIT_MAX, 100),
    },
    corsOrigin: process.env.CORS_ORIGIN || '*',
  },

  seed: {
    adminEmail: process.env.SEED_ADMIN_EMAIL || 'admin@company.com',
    adminPassword: process.env.SEED_ADMIN_PASSWORD || 'Admin@12345',
  },
};

/** Fail fast in production if critical secrets are still defaults. */
if (config.isProd) {
  const weak = [];
  if (config.jwt.accessSecret.includes('change_me')) weak.push('JWT_ACCESS_SECRET');
  if (config.jwt.refreshSecret.includes('change_me')) weak.push('JWT_REFRESH_SECRET');
  if (weak.length) {
    throw new Error(`Refusing to start in production with default secrets: ${weak.join(', ')}`);
  }
}

module.exports = config;
