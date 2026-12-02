const config = require('../config');

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const status = err.statusCode || err.status || 500;

  console.error(`[${req.method} ${req.originalUrl}]`, err.stack || err);

  const message =
    status >= 500 && config.isProduction
      ? 'Error interno del servidor'
      : err.message || 'Error en el servidor';

  res.status(status).json({ error: message });
};

module.exports = errorHandler;
