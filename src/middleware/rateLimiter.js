const rateLimit = require('express-rate-limit');
const config = require('../config');

/** Global limiter applied to the whole API. */
const globalLimiter = rateLimit({
  windowMs: config.security.rateLimit.windowMs,
  max: config.security.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
  skip: () => config.isTest,
});

/** Stricter limiter for auth endpoints to slow credential stuffing. */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts.' },
  skip: () => config.isTest,
});

module.exports = { globalLimiter, authLimiter };
