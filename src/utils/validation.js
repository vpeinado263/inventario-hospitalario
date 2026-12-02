export const INSUMO_LIMITS = {
  nameMin: 3,
  nameMax: 200,
  commentsMax: 1000,
  quantityMax: 1000000,
};

export const validateInsumo = (input) => {
  const name = typeof input?.name === 'string' ? input.name.trim() : '';
  const comments = typeof input?.comments === 'string' ? input.comments.trim() : '';
  const rawQuantity = input?.quantity;
  const quantity =
    typeof rawQuantity === 'string' && rawQuantity.trim() !== ''
      ? Number(rawQuantity)
      : rawQuantity;

  if (!name) return 'El nombre del insumo es obligatorio.';
  if (name.length < INSUMO_LIMITS.nameMin) {
    return `El nombre debe tener al menos ${INSUMO_LIMITS.nameMin} caracteres.`;
  }
  if (name.length > INSUMO_LIMITS.nameMax) {
    return `El nombre no puede superar los ${INSUMO_LIMITS.nameMax} caracteres.`;
  }

  if (!Number.isInteger(quantity)) return 'La cantidad debe ser un número entero.';
  if (quantity <= 0) return 'La cantidad debe ser mayor a cero.';
  if (quantity > INSUMO_LIMITS.quantityMax) {
    return `La cantidad no puede superar ${INSUMO_LIMITS.quantityMax}.`;
  }

  if (comments.length > INSUMO_LIMITS.commentsMax) {
    return `Los detalles no pueden superar los ${INSUMO_LIMITS.commentsMax} caracteres.`;
  }

  return null;
};

export const normalizeInsumo = (input, id = null) => ({
  ...(id !== null && id !== undefined ? { id } : {}),
  name: String(input.name ?? '').trim(),
  quantity: Number(input.quantity),
  comments: String(input.comments ?? '').trim(),
});
