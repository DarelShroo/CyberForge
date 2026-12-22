const test = require('node:test');
const assert = require('node:assert/strict');
const { get, post, LAB } = require('./helpers');

const SID = 'network-system-hardening';
const TID = 'linux-service-hardening';
const T = `/subjects/${SID}/topics/${TID}`;

test('usuario nuevo: todo al 0 % y nada completado', async () => {
  const { data } = await get('/progress');
  assert.equal(data.totals.percent, 0);
  assert.equal(data.totals.topicsCompleted, 0);
  assert.equal(data.totals.labsCompleted, 0);
  assert.equal(data.totals.subjectsStarted, 0);
  for (const s of data.subjects) assert.ok(['not-started', 'unavailable'].includes(s.progress.status), s.id);
  assert.equal(data.lastActivity, null);
});

test('las seis asignaturas y los módulos de fundamentos e IA existen; las que no tienen temas no cuentan', async () => {
  const { data } = await get('/subjects');
  assert.equal(data.length, 8);
  const empty = data.filter((s) => s.topicCount === 0);
  for (const s of empty) {
    assert.equal(s.progress.status, 'unavailable');
    assert.equal(s.progress.percent, null);
  }
});

test('asignatura → unidad → tema: unidades del curso, sin temas no cuentan', async () => {
  const { data: list } = await get('/subjects');
  // 36 unidades del curso + los 4 bloques de fundamentos + los 4 del módulo de IA.
  assert.equal(list.reduce((n, s) => n + s.unitCount, 0), 44);
  const { data: s } = await get(`/subjects/${SID}`);
  assert.equal(s.units.length, 9);
  const brs09 = s.units.find((u) => u.id === 'brs09');
  assert.equal(brs09.topics[0].id, TID, 'el tema original va primero (order 1)');
  assert.ok(brs09.topics.map((t) => t.id).includes('configuracion-sistemas'));
  assert.equal(brs09.progress.status, 'not-started');
  for (const u of s.units.filter((x) => !x.topics.length)) {
    assert.equal(u.progress.status, 'unavailable');
    assert.equal(u.progress.percent, null);
  }
  assert.equal(s.otherTopics.length, 0);
  const { data: topic } = await get(T);
  assert.equal(topic.unit.code, 'BRS09');
  // Las fuentes son trazabilidad interna (topic.json): la API no las publica.
  assert.equal('sources' in topic, false);
  for (const u of s.units) assert.equal('sources' in u, false, u.code);
});

test('abrir la asignatura y el tema no los marca como completados', async () => {
  const subject = await get(`/subjects/${SID}`);
  assert.equal(subject.data.progress.status, 'not-started');
  const topic = await get(T);
  assert.equal(topic.status, 200);
  assert.equal(topic.data.progress.percent, 0);
  assert.equal(topic.data.progress.status, 'not-started');
  assert.equal(topic.data.progress.visited, true);
  const { data } = await get('/progress');
  assert.equal(data.totals.subjectsVisited, 1);
  assert.equal(data.totals.subjectsStarted, 0);
  assert.equal(data.totals.percent, 0);
});

test('el contenido del tema carga sin respuestas', async () => {
  const { data } = await get(T);
  assert.equal(data.sections.length, 5);
  assert.ok(data.sections.every((s) => s.html.length > 200));
  assert.ok(data.exercises.every((q) => !('answer' in q) && !('explanation' in q)));
});

test('cada actividad real actualiza su bloque y el porcentaje', async () => {
  let r = await post(`${T}/sections/introduccion/read`);
  assert.equal(r.data.progress.status, 'in-progress');
  assert.equal(r.data.progress.blocks.find((b) => b.id === 'theory').done, 1);
  const p1 = r.data.progress.percent;
  assert.ok(p1 > 0);

  r = await post(`${T}/exercises/ss-flags`, { answer: 0 });
  assert.equal(r.data.correct, false);
  assert.equal(r.data.explanation, null);
  assert.equal(r.data.progress.percent, p1, 'un fallo no suma');

  r = await post(`${T}/exercises/ss-flags`, { answer: 1 });
  assert.equal(r.data.correct, true);
  assert.ok(r.data.progress.percent > p1);

  r = await post(`${T}/assessment`, { answers: { 'q-principle': 1 } });
  assert.equal(r.status, 409, 'sin intento no se puede entregar');
  const at = await post(`${T}/assessment/attempt`);
  assert.equal(at.status, 200);
  const again = await post(`${T}/assessment/attempt`);
  assert.equal(again.data.attempt.id, at.data.attempt.id, 'un intento pendiente se reanuda');
  assert.ok(at.data.attempt.questions.every((q) => q.answer === undefined && q.explanation === undefined));
  r = await post(`${T}/assessment`, { attemptId: at.data.attempt.id, answers: {} });
  assert.equal(r.data.passed, false);
  assert.equal(r.data.revealed, false, 'suspenso en el primer intento: sin soluciones');
  assert.ok(r.data.results.every((x) => x.answer === undefined));
  assert.equal(r.data.progress.assessmentPassed, false);
  const st = await get(`${T}/assessment`);
  assert.equal(st.data.attempts.length, 1);
  assert.equal(st.data.first, 0);
  r = await post(`${T}/assessment`, { attemptId: at.data.attempt.id, answers: {} });
  assert.equal(r.status, 409, 'un intento entregado no se puede volver a entregar');

  const subject = await get(`/subjects/${SID}`);
  assert.equal(subject.data.progress.status, 'in-progress');
});

test('reiniciar una asignatura borra su progreso persistido', async () => {
  const r = await post('/progress/reset', { scope: 'subject', id: SID });
  assert.equal(r.status, 200);
  const topic = await get(T);
  assert.equal(topic.data.progress.percent, 0);
  assert.equal(topic.data.progress.sectionsRead, 0);
  assert.deepEqual(topic.data.progress.exercises, {});
});

test('reiniciar todo devuelve el perfil a 0 %', async () => {
  await post(`${T}/sections/introduccion/read`);
  const r = await post('/progress/reset', { scope: 'all' });
  assert.equal(r.status, 200);
  const { data } = await get('/progress');
  assert.equal(data.totals.percent, 0);
  assert.equal(data.totals.subjectsVisited, 0);
  assert.equal(data.lastActivity, null);
});

test('un ámbito de reinicio inválido se rechaza', async () => {
  assert.equal((await post('/progress/reset', { scope: 'todo' })).status, 400);
  assert.equal((await post('/progress/reset', { scope: 'lab', id: '../x' })).status, 404);
  assert.equal((await get(`/labs/${LAB}`)).status, 200);
});
