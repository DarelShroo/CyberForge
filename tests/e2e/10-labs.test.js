/**
 * Validación de extremo a extremo de cada laboratorio, como lo haría un alumno.
 * Cada fichero tests/e2e/labs/<lab>.json describe:
 *   tools     órdenes que las instrucciones usan y deben existir en el entorno
 *   initial   comprobaciones del estado inicial ({ cmd, equals | match })
 *   negative  intentos incorrectos o incompletos que la verificación debe rechazar
 *   solution  el procedimiento correcto, actividad a actividad
 * El ejecutor: inicia el laboratorio, verifica el estado inicial y que TODAS las
 * comprobaciones fallan, prueba los errores típicos, aplica la solución
 * comprobando cada actividad, finaliza (100 %), reinicia y verifica que todo
 * vuelve a fallar y que el estado inicial se ha restaurado.
 * Las especificaciones viven fuera de content/ para que el alumno, que es root
 * en el laboratorio, no tenga las soluciones a mano en /labs.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { get, post, openTerminal } = require('./helpers');

const SPECS_DIR = path.join(__dirname, 'labs');
const only = process.env.CYBERFORGE_LABS ? process.env.CYBERFORGE_LABS.split(',') : null;
const specs = fs.readdirSync(SPECS_DIR).filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(fs.readFileSync(path.join(SPECS_DIR, f), 'utf-8')))
  .filter((s) => !only || only.includes(s.lab));

async function sh(lab, command) {
  const { status, data } = await post(`/labs/${lab}/exec`, { command });
  if (status !== 200) throw new Error(`exec ${status}: ${data.message}`);
  return { ...data, out: `${data.stdout}${data.stderr}`.trim() };
}
async function check(lab, activity) {
  const { status, data } = await post(`/labs/${lab}/activities/${activity}/check`);
  if (status !== 200) throw new Error(`check ${status}: ${data.message}`);
  return data;
}
async function expectAll(lab, list, where) {
  for (const e of list || []) {
    const r = await sh(lab, e.cmd);
    if ('equals' in e) assert.equal(r.out, e.equals, `${where}: ${e.cmd}`);
    if ('match' in e) assert.match(r.out, new RegExp(e.match, 'm'), `${where}: ${e.cmd}\n${r.out}`);
    if ('notMatch' in e) assert.doesNotMatch(r.out, new RegExp(e.notMatch, 'm'), `${where}: ${e.cmd}\n${r.out}`);
    if ('exit' in e) assert.equal(r.exit_code, e.exit, `${where}: ${e.cmd} (código)\n${r.out}`);
  }
}
async function run(lab, cmds, where) {
  for (const c of cmds || []) {
    const r = await sh(lab, c);
    assert.equal(r.timed_out, false, `${where}: tiempo agotado en ${c}`);
  }
}
async function reset(lab) {
  const r = await post(`/labs/${lab}/reset`);
  assert.equal(r.status, 200, `${lab}: reset ${r.data.message}`);
  assert.equal(r.data.environmentStatus.ready, true);
}

for (const spec of specs) {
  const lab = spec.lab;
  test(`[${lab}] estado inicial reproducible y comprobaciones en rojo`, async () => {
    const info = await get(`/labs/${lab}`);
    assert.equal(info.status, 200);
    const activities = info.data.activities.map((a) => a.id);
    assert.equal((await post(`/labs/${lab}/start`)).status, 200);
    if (spec.tools?.length) {
      const r = await sh(lab, `for t in ${spec.tools.join(' ')}; do command -v $t >/dev/null || echo FALTA $t; done`);
      assert.equal(r.out, '', `${lab}: herramientas ausentes`);
    }
    await expectAll(lab, spec.initial, 'inicial');
    for (const a of activities) assert.equal((await check(lab, a)).passed, false, `${lab}/${a} debe fallar al inicio`);
  });

  test(`[${lab}] los intentos incorrectos no se dan por buenos`, async () => {
    for (const n of spec.negative || []) {
      if (n.reset !== false) await reset(lab);
      await run(lab, n.cmds, n.label);
      await expectAll(lab, n.expect, n.label);
      const r = await check(lab, n.check);
      assert.equal(r.passed, false, `${n.label}: ${r.message}`);
      if (n.message) assert.match(r.message, new RegExp(n.message), `${n.label}: mensaje`);
    }
  });

  test(`[${lab}] procedimiento correcto: cada actividad se verifica sobre el estado real`, async () => {
    await reset(lab);
    for (const step of spec.solution) {
      await run(lab, step.cmds, step.activity);
      await expectAll(lab, step.expect, step.activity);
      if (step.activity) {
        const r = await check(lab, step.activity);
        assert.equal(r.passed, true, `${lab}/${step.activity}: ${r.message}\n${(r.details || []).join('\n')}`);
      }
    }
    const fin = await post(`/labs/${lab}/finish`);
    assert.equal(fin.data.passed, true, JSON.stringify(fin.data.results, null, 1));
    assert.equal(fin.data.score, 100);
    assert.equal(fin.data.progress.status, 'completed');
  });

  // Lo mismo, pero tecleado en la terminal interactiva (PTY), como haría el
  // alumno: cada orden se escribe en una shell real que conserva su estado.
  test(`[${lab}] procedimiento completo tecleado en la terminal interactiva`, async () => {
    await reset(lab);
    const term = await openTerminal(lab);
    try {
      await term.waitFor(/# $/m);
      await term.instrument();
      for (const step of spec.solution) {
        for (const c of step.cmds || []) {
          await term.run('cd /root');
          await term.run(c, { timeout: 60000 });
        }
        await expectAll(lab, step.expect, `${step.activity} (terminal)`);
        if (step.activity) {
          const r = await check(lab, step.activity);
          assert.equal(r.passed, true, `${lab}/${step.activity} (terminal): ${r.message}\n${term.text().slice(-1500)}`);
        }
      }
      const fin = await post(`/labs/${lab}/finish`);
      assert.equal(fin.data.passed, true, JSON.stringify(fin.data.results, null, 1));
      assert.equal(fin.data.score, 100);
      assert.deepEqual(term.errors, [], 'la terminal no pierde la conexión');
    } finally {
      await term.close();
    }
  });

  test(`[${lab}] reiniciar devuelve el estado inicial`, async () => {
    await reset(lab);
    await expectAll(lab, spec.initial, 'tras reiniciar');
    const info = await get(`/labs/${lab}`);
    for (const a of info.data.activities) assert.equal((await check(lab, a.id)).passed, false, `${lab}/${a.id} tras reiniciar`);
    assert.equal((await get(`/labs/${lab}`)).data.progress.checksPassed, 0);
  });
}
