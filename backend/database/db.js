const { Pool } = require('pg');
const config = require('../config');

const pool = new Pool({
  connectionString: config.databaseUrl || undefined,
  ssl: config.dbSsl
    ? {
        require: true,
        rejectUnauthorized: config.dbSslRejectUnauthorized,
      }
    : false,
  connectionTimeoutMillis: config.dbConnectionTimeoutMs,
  query_timeout: config.dbQueryTimeoutMs,
  idleTimeoutMillis: 30000,
  max: config.dbPoolMax,
});

// Evita que un error inesperado de un cliente inactivo tumbe el proceso.
pool.on('error', (error) => {
  console.error('Error inesperado en el pool de PostgreSQL:', error.message);
});

const runOptional = async (sql, label) => {
  try {
    await pool.query(sql);
  } catch (error) {
    // Ignoramos objetos que ya existen: son mejoras idempotentes.
    if (['42710', '42P07', '42723'].includes(error.code)) return;
    console.warn(`⚠️  No se pudo aplicar ${label}: ${error.message}`);
  }
};

const initDatabase = async () => {
  if (!config.databaseUrl) {
    throw new Error('DATABASE_URL no está configurada.');
  }

  // Tabla base. En instalaciones existentes no se alteran los tipos ya creados.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS insumos (
      id SERIAL PRIMARY KEY,
      name VARCHAR(200) NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 0,
      comments TEXT,
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Restricciones para bases existentes. NOT VALID evita fallar por datos antiguos.
  await runOptional(
    `ALTER TABLE insumos
       ADD CONSTRAINT insumos_name_length_chk
       CHECK (char_length(btrim(name)) BETWEEN 3 AND 200) NOT VALID`,
    'restricción de longitud del nombre'
  );

  await runOptional(
    `ALTER TABLE insumos
       ADD CONSTRAINT insumos_quantity_chk
       CHECK (quantity >= 0) NOT VALID`,
    'restricción de cantidad'
  );

  await runOptional(
    `ALTER TABLE insumos
       ADD CONSTRAINT insumos_comments_length_chk
       CHECK (comments IS NULL OR char_length(comments) <= 1000) NOT VALID`,
    'restricción de longitud de comentarios'
  );

  await runOptional(
    `CREATE INDEX IF NOT EXISTS idx_insumos_name_lower ON insumos (lower(name))`,
    'índice de búsqueda por nombre'
  );

  // Mantiene updated_at actualizado incluso si otra consulta olvida hacerlo.
  await runOptional(
    `CREATE OR REPLACE FUNCTION set_insumos_updated_at()
     RETURNS TRIGGER AS $$
     BEGIN
       NEW.updated_at = CURRENT_TIMESTAMP;
       RETURN NEW;
     END;
     $$ LANGUAGE plpgsql`,
    'función de updated_at'
  );

  await runOptional(
    `DROP TRIGGER IF EXISTS insumos_set_updated_at ON insumos`,
    'trigger anterior de updated_at'
  );

  await runOptional(
    `CREATE TRIGGER insumos_set_updated_at
     BEFORE UPDATE ON insumos
     FOR EACH ROW
     EXECUTE FUNCTION set_insumos_updated_at()`,
    'trigger de updated_at'
  );

  console.log('✅ Base de datos lista');
  return true;
};

const testConnection = async () => {
  if (!config.databaseUrl) {
    throw new Error('DATABASE_URL no está configurada.');
  }

  const client = await pool.connect();
  try {
    const result = await client.query('SELECT version()');
    console.log('📦 Conectado a:', result.rows[0].version);
    return true;
  } finally {
    client.release();
  }
};

module.exports = {
  pool,
  initDatabase,
  testConnection,
};
