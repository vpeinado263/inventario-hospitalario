const LIMITS = {
  nameMin: 3,
  nameMax: 200,
  commentsMax: 1000,
  quantityMax: 1000000,
};

const normalizeText = (value) => (typeof value === 'string' ? value.trim() : '');

/**
 * Valida y normaliza el cuerpo de un insumo.
 * Devuelve { errors, value } para que el controlador pueda responder 400.
 */
const validateInsumoPayload = (body) => {
  const errors = [];
  const name = normalizeText(body?.name);
  const comments = normalizeText(body?.comments);
  const rawQuantity = body?.quantity;
  const quantity =
    typeof rawQuantity === 'string' && rawQuantity.trim() !== ''
      ? Number(rawQuantity)
      : rawQuantity;

  if (!name) {
    errors.push('El nombre del insumo es obligatorio.');
  } else if (name.length < LIMITS.nameMin) {
    errors.push(`El nombre debe tener al menos ${LIMITS.nameMin} caracteres.`);
  } else if (name.length > LIMITS.nameMax) {
    errors.push(`El nombre no puede superar los ${LIMITS.nameMax} caracteres.`);
  }

  if (!Number.isInteger(quantity)) {
    errors.push('La cantidad debe ser un número entero.');
  } else if (quantity <= 0) {
    errors.push('La cantidad debe ser mayor a cero.');
  } else if (quantity > LIMITS.quantityMax) {
    errors.push(`La cantidad no puede superar ${LIMITS.quantityMax}.`);
  }

  if (comments.length > LIMITS.commentsMax) {
    errors.push(`Los detalles no pueden superar los ${LIMITS.commentsMax} caracteres.`);
  }

  return {
    errors,
    value: { name, quantity, comments },
  };
};

const parseId = (rawId) => {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
};

const parsePagination = (query) => {
  const rawLimit = Number(query?.limit);
  const rawOffset = Number(query?.offset);
  const limit = Number.isInteger(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 1000) : 1000;
  const offset = Number.isInteger(rawOffset) && rawOffset >= 0 ? rawOffset : 0;
  return { limit, offset };
};

module.exports = {
  LIMITS,
  normalizeText,
  validateInsumoPayload,
  parseId,
  parsePagination,
};
