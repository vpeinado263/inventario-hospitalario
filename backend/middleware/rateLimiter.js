const rateLimitModule = require('express-rate-limit');
const config = require('../config');

// Compatibilidad con express-rate-limit v7 (max) y v8 (limit).
const rateLimit = rateLimitModule.rateLimit || rateLimitModule;

const limiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMax,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'Demasiadas solicitudes. Intenta de nuevo en un minuto.',
  },
});

module.exports = limiter;
