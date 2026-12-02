const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const config = require('./config');
const { pool } = require('./database/db');
const errorHandler = require('./middleware/errorHandler');
const apiKey = require('./middleware/apiKey');
const rateLimiter = require('./middleware/rateLimiter');
const insumosRoutes = require('./routes/insumosRoutes');

const app = express();

app.set('trust proxy', 1);

// CORS configurable por entorno. Sin origen (curl, health checks) se permite.
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || config.allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      const error = new Error('Origen no permitido por CORS.');
      error.statusCode = 403;
      return callback(error);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'x-api-key'],
    exposedHeaders: ['X-Total-Count'],
    optionsSuccessStatus: 204,
    maxAge: 86400,
  })
);

app.use(helmet());
app.use(express.json({ limit: '20kb' }));

if (config.nodeEnv !== 'test') {
  app.use(morgan(config.isProduction ? 'combined' : 'dev'));
}

// Health check público para Render y monitoreo.
app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    return res.json({
      status: 'ok',
      db: 'up',
      uptime: Math.round(process.uptime()),
    });
  } catch (error) {
    return res.status(503).json({
      status: 'degraded',
      db: 'down',
      error: 'La base de datos no responde.',
    });
  }
});

app.get('/', (req, res) => {
  res.json({ message: 'Bienvenido a la API de Insumos.' });
});

app.use('/insumos', rateLimiter, apiKey, insumosRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Recurso no encontrado.' });
});

// Manejo de errores
app.use(errorHandler);

module.exports = app;
