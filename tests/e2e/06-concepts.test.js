/**
 * Concept library through the real API of the isolated stack: index, cards,
 * relations, integration with topics and persistence of favourites (reset of
 * progress, container restart).
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { api, get, post, compose, webUp } = require('./helpers');

// One category per JSON file in content/concepts, except the library header.
const CATEGORIES = fs.readdirSync(path.join(__dirname, '../../content/concepts'))
  .filter((f) => f.endsWith('.json') && f !== 'library.json').length;

const put = (route, body) => api('PUT', route, body);

// Favourites survive progress resets by design, so earlier suites (the UI
// test marks one) may have left some: start from an empty list.
test.before(async () => {
  for (const id of (await get('/concepts')).data.favorites) await put(`/concepts/${id}/favorite`, { favorite: false });
});

test('el índice trae todas las categorías y conceptos, sin favoritos al empezar', async () => {
  const { status, data } = await get('/concepts');
  assert.equal(status, 200);
  assert.equal(data.categories.length, CATEGORIES);
  assert.ok(data.concepts.length >= 200, `${data.concepts.length} conceptos`);
  assert.equal(data.categories.reduce((n, c) => n + c.count, 0), data.concepts.length);
  assert.deepEqual(data.favorites, []);
  const cve = data.concepts.find((c) => c.id === 'cve');
  assert.equal(cve.acronym, 'CVE');
  assert.equal(cve.explanation, undefined, 'el índice solo lleva el resumen');
});

test('la ficha resuelve relaciones, temas con sección y procedencia', async () => {
  const { status, data } = await get('/concepts/cve');
  assert.equal(status, 200);
  assert.equal(data.name, 'Common Vulnerabilities and Exposures');
  assert.equal(data.category.id, 'gestion-vulnerabilidades');
  assert.ok(data.explanation && data.importance);
  for (const id of ['cwe', 'cvss', 'epss', 'cisa-kev']) assert.ok(data.related.some((r) => r.id === id), id);
  const topic = data.topics.find((t) => t.topicId === 'vulnerability-management');
  assert.equal(topic.sectionId, 'cve-cwe-cvss');
  assert.ok(topic.topicTitle && topic.sectionTitle && topic.subjectTitle);
  assert.equal('source' in data, false);
  assert.equal(data.favorite, false);
  // Relación inversa: SBOM enlaza a CVE aunque CVE la liste también; XZ Utils la referencia.
  const all = [...data.related, ...data.referencedBy].map((r) => r.id);
  assert.ok(all.includes('xz-utils'));
});

test('conceptos inexistentes o ids maliciosos devuelven 404', async () => {
  assert.equal((await get('/concepts/no-existe')).status, 404);
  assert.equal((await get('/concepts/..%2F..%2Fetc')).status, 404);
  assert.equal((await put('/concepts/no-existe/favorite', { favorite: true })).status, 404);
  assert.equal((await put('/concepts/cve/favorite', { favorite: 'sí' })).status, 400);
});

test('el tema incluye sus conceptos por sección, tomados de la biblioteca', async () => {
  const { data } = await get('/subjects/network-system-hardening/topics/risk-resilience');
  const rpo = data.concepts.find((c) => c.id === 'rpo');
  assert.ok(rpo, 'RPO aparece en el tema');
  assert.ok(rpo.sections.includes('backups'));
  assert.ok(rpo.definition.length > 20);
});

test('marcar y desmarcar favoritos; el más reciente va primero', async () => {
  assert.deepEqual((await put('/concepts/cve/favorite', { favorite: true })).data.favorites, ['cve']);
  await new Promise((r) => setTimeout(r, 20));
  const { data } = await put('/concepts/rpo/favorite', { favorite: true });
  assert.deepEqual(data.favorites, ['rpo', 'cve']);
  assert.equal((await get('/concepts/rpo')).data.favorite, true);
  assert.deepEqual((await put('/concepts/rpo/favorite', { favorite: true })).data.favorites, ['rpo', 'cve'], 'idempotente');
});

test('los favoritos no son progreso: reiniciar todo el progreso los conserva', async () => {
  const before = (await get('/progress')).data.totals.percent;
  assert.equal(before, 0, 'marcar favoritos no suma progreso');
  assert.equal((await post('/progress/reset', { scope: 'all' })).status, 200);
  assert.deepEqual((await get('/concepts')).data.favorites, ['rpo', 'cve']);
});

test('los favoritos sobreviven al reinicio del contenedor', async () => {
  compose('restart', 'api');
  await webUp();
  assert.deepEqual((await get('/concepts')).data.favorites, ['rpo', 'cve']);
  assert.deepEqual((await put('/concepts/rpo/favorite', { favorite: false })).data.favorites, ['cve']);
  assert.deepEqual((await put('/concepts/cve/favorite', { favorite: false })).data.favorites, []);
});
