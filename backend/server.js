const app = require('./app');
const config = require('./config');
const { pool, initDatabase, testConnection } = require('./database/db');

const RETRY_DELAY_MS = 10000;

const startServer = () => {
  // Escuchamos primero: así Render puede comprobar el puerto y /health
  // mientras la base de datos termina de inicializarse.
  const server = app.listen(config.port, () => {
    console.log(`🚀 Servidor corriendo en puerto ${config.port}`);
  });

  let retryTimer = null;
  let shuttingDown = false;

  const initializeDatabase = async () => {
    if (shuttingDown) return;

    try {
      await testConnection();
      await initDatabase();
    } catch (error) {
      console.error('No se pudo inicializar la base de datos:', error.message);
      console.error(`Reintentando en ${RETRY_DELAY_MS / 1000} segundos...`);
      retryTimer = setTimeout(initializeDatabase, RETRY_DELAY_MS);
      retryTimer.unref?.();
    }
  };

  initializeDatabase();

  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;

    console.log(`${signal} recibido. Cerrando servidor...`);
    if (retryTimer) clearTimeout(retryTimer);

    server.close(async () => {
      try {
        await pool.end();
      } catch (error) {
        console.error('Error cerrando el pool de PostgreSQL:', error.message);
      }
      process.exit(0);
    });

    // Fuerza la salida si alguna conexión queda colgada.
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

startServer();
