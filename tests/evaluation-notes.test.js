/**
 * Notas de la evaluación: preguntas retiradas del intento y la entrega sin preguntas.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const load = () => import(pathToFileURL(path.join(__dirname, '../web/src/lib/evaluation-notes.mjs')).href);

test('withdrawnCount: total menos corregidas, nunca negativo', async () => {
  const { withdrawnCount } = await load();
  assert.equal(withdrawnCount({ total: 10, results: new Array(6).fill({}) }), 4);
  assert.equal(withdrawnCount({ total: 10, results: new Array(10).fill({}) }), 0);
  assert.equal(withdrawnCount({ total: 0, results: [] }), 0);
  assert.equal(withdrawnCount({ total: 3, results: new Array(5).fill({}) }), 0);
  assert.equal(withdrawnCount({ total: 5, results: [] }), 5);
});

test('withdrawnNote: concordancia singular y plural, y nada si no hay retiradas', async () => {
  const { withdrawnNote } = await load();
  assert.equal(withdrawnNote(0), '');
  assert.equal(
    withdrawnNote(1),
    '1 pregunta de este intento se retiró o cambió mientras lo hacías: cuenta en el total, pero puedes empezar otro intento.',
  );
  assert.equal(
    withdrawnNote(4),
    '4 preguntas de este intento se retiraron o cambiaron mientras lo hacías: cuentan en el total, pero puedes empezar otro intento.',
  );
});
