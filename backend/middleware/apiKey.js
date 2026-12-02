const config = require('../config');

/**
 * Protección opcional mediante API key.
 * Si API_KEY no está definida, la API queda abierta (útil en desarrollo).
 * No sustituye una autenticación real de usuarios, pero evita accesos casuales.
 */
const apiKey = (req, res, next) => {
  if (!config.apiKey) return next();

  const provided = req.get('x-api-key');
  if (provided && provided === config.apiKey) return next();

  return res.status(401).json({ error: 'No autorizado. Falta la API key o no es válida.' });
};

module.exports = apiKey;
