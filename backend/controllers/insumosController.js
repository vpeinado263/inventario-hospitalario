const { pool } = require('../database/db');
const { validateInsumoPayload, parseId, parsePagination } = require('../utils/validation');

const getInsumos = async (req, res) => {
  try {
    const { limit, offset } = parsePagination(req.query);

    const [dataResult, countResult] = await Promise.all([
      pool.query(
        `SELECT id, name, quantity, comments, created_at, updated_at
         FROM insumos
         ORDER BY id DESC
         LIMIT $1 OFFSET $2`,
        [limit, offset]
      ),
      pool.query('SELECT COUNT(*)::int AS total FROM insumos'),
    ]);

    res.set('X-Total-Count', String(countResult.rows[0]?.total ?? 0));
    res.json(dataResult.rows);
  } catch (error) {
    console.error('Error en getInsumos:', error);
    res.status(500).json({ error: 'Error al obtener los insumos' });
  }
};

const getInsumoById = async (req, res) => {
  const id = parseId(req.params.id);

  if (id === null) {
    return res.status(400).json({ error: 'El ID del insumo no es válido.' });
  }

  try {
    const { rows } = await pool.query(
      `SELECT id, name, quantity, comments, created_at, updated_at
       FROM insumos WHERE id = $1`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Insumo no encontrado.' });
    }

    return res.json(rows[0]);
  } catch (error) {
    console.error('Error en getInsumoById:', error);
    return res.status(500).json({ error: 'Error al obtener el insumo' });
  }
};

const createInsumo = async (req, res) => {
  const { errors, value } = validateInsumoPayload(req.body);

  if (errors.length > 0) {
    return res.status(400).json({ error: errors[0], details: errors });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO insumos (name, quantity, comments)
       VALUES ($1, $2, $3)
       RETURNING id, name, quantity, comments, created_at, updated_at`,
      [value.name, value.quantity, value.comments]
    );

    return res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error en createInsumo:', error);
    return res.status(500).json({ error: 'Error al crear el insumo' });
  }
};

const updateInsumo = async (req, res) => {
  const id = parseId(req.params.id);

  if (id === null) {
    return res.status(400).json({ error: 'El ID del insumo no es válido.' });
  }

  const { errors, value } = validateInsumoPayload(req.body);

  if (errors.length > 0) {
    return res.status(400).json({ error: errors[0], details: errors });
  }

  try {
    const { rows } = await pool.query(
      `UPDATE insumos
       SET name = $1, quantity = $2, comments = $3, updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING id, name, quantity, comments, created_at, updated_at`,
      [value.name, value.quantity, value.comments, id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Insumo no encontrado.' });
    }

    return res.json(rows[0]);
  } catch (error) {
    console.error('Error en updateInsumo:', error);
    return res.status(500).json({ error: 'Error al actualizar el insumo' });
  }
};

const deleteInsumo = async (req, res) => {
  const id = parseId(req.params.id);

  if (id === null) {
    return res.status(400).json({ error: 'El ID del insumo no es válido.' });
  }

  try {
    const { rows } = await pool.query('DELETE FROM insumos WHERE id = $1 RETURNING id', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Insumo no encontrado.' });
    }

    return res.json({ message: 'Insumo eliminado correctamente.' });
  } catch (error) {
    console.error('Error en deleteInsumo:', error);
    return res.status(500).json({ error: 'Error al eliminar el insumo' });
  }
};

module.exports = {
  getInsumos,
  getInsumoById,
  createInsumo,
  updateInsumo,
  deleteInsumo,
};
