const test = require('node:test');
const assert = require('node:assert/strict');

const { validateInsumoPayload, parseId, parsePagination, LIMITS } = require('../utils/validation');

test('acepta y normaliza un insumo válido', () => {
  const result = validateInsumoPayload({
    name: '  Gasas estériles  ',
    quantity: '5',
    comments: '  Para el turno de noche  ',
  });

  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.value, {
    name: 'Gasas estériles',
    quantity: 5,
    comments: 'Para el turno de noche',
  });
});

test('rechaza nombre vacío, corto o demasiado largo', () => {
  assert.equal(validateInsumoPayload({ name: '   ', quantity: 1 }).errors.length, 1);
  assert.equal(validateInsumoPayload({ name: 'ab', quantity: 1 }).errors.length, 1);
  assert.equal(
    validateInsumoPayload({ name: 'a'.repeat(LIMITS.nameMax + 1), quantity: 1 }).errors.length,
    1
  );
});

test('rechaza cantidades inválidas', () => {
  const invalidQuantities = [0, -1, 1.5, '2.5', 'abc', null, undefined];

  for (const quantity of invalidQuantities) {
    const result = validateInsumoPayload({ name: 'Gasas', quantity });
    assert.ok(result.errors.length > 0, `La cantidad ${quantity} debería ser inválida`);
  }
});

test('rechaza cantidades excesivas y comentarios demasiado largos', () => {
  assert.ok(
    validateInsumoPayload({ name: 'Gasas', quantity: LIMITS.quantityMax + 1 }).errors.length > 0
  );

  assert.ok(
    validateInsumoPayload({
      name: 'Gasas',
      quantity: 1,
      comments: 'x'.repeat(LIMITS.commentsMax + 1),
    }).errors.length > 0
  );
});

test('parseId acepta enteros positivos y rechaza el resto', () => {
  assert.equal(parseId(1), 1);
  assert.equal(parseId('42'), 42);
  assert.equal(parseId(0), null);
  assert.equal(parseId(-3), null);
  assert.equal(parseId('1.5'), null);
  assert.equal(parseId('abc'), null);
});

test('parsePagination aplica límites y valores por defecto', () => {
  assert.deepEqual(parsePagination({}), { limit: 1000, offset: 0 });
  assert.deepEqual(parsePagination({ limit: '25', offset: '10' }), { limit: 25, offset: 10 });
  assert.deepEqual(parsePagination({ limit: '5000', offset: '-4' }), {
    limit: 1000,
    offset: 0,
  });
});
