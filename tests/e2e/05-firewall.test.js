/**
 * Red de seguridad del cortafuegos ("commit confirmed"): un ruleset que corta
 * el acceso de la plataforma al agente se revierte solo; uno que no lo corta
 * se mantiene. También se comprueba que reiniciar un laboratorio vacía el
 * cortafuegos.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { get, post, sleep, waitFor, sh: shIn } = require('./helpers');

// Solo los laboratorios que practican el cortafuegos reciben NET_ADMIN (lab-runner/internal/lab/policy.go).
const LAB = 'cortafuegos-dmz';
const sh = (command) => shIn(command, LAB);

test('preparación', async () => {
  assert.equal((await post(`/labs/${LAB}/start`)).status, 200);
});

test('un ruleset que no bloquea a la plataforma se confirma y se mantiene', async () => {
  const r = await sh("nft add table inet prueba && nft add chain inet prueba input '{ type filter hook input priority 0; policy accept; }' && nft add rule inet prueba input tcp dport 9999 drop");
  assert.equal(r.firewall_changed, true);
  assert.equal(r.firewall_confirmed, true);
  await sleep(24000); // más que el plazo de reversión: se comprueba que NO ocurre
  assert.match((await sh('nft list ruleset')).out, /dport 9999 drop/);
});

test('un ruleset que bloquea el puerto del agente se revierte automáticamente', async () => {
  const r = await sh("nft add chain inet prueba bloqueo '{ type filter hook input priority -10; policy drop; }'");
  assert.equal(r.firewall_changed, true);
  assert.equal(r.firewall_confirmed, false, 'la confirmación no llega: el agente queda aislado');
  assert.equal((await get(`/labs/${LAB}`)).data.environmentStatus.online, false);
  // El agente vuelve a ser accesible cuando vence el plazo de reversión (20 s).
  await waitFor(async () => (await get(`/labs/${LAB}`)).data.environmentStatus.online, { timeout: 45000 });
  const rules = (await sh('nft list ruleset')).out;
  assert.doesNotMatch(rules, /policy drop/, 'se descarta la cadena que bloqueaba');
  assert.match(rules, /dport 9999 drop/, 'se conserva el último ruleset confirmado');
});

test('reiniciar el laboratorio devuelve el cortafuegos al ruleset de arranque', async () => {
  await sh('nft add table inet prueba2; nft flush ruleset');
  assert.equal((await sh('getent hosts web >/dev/null && echo OK')).out, 'OK', 'el DNS no depende de reglas');
  await sh('nft add table inet prueba3');
  assert.equal((await post(`/labs/${LAB}/reset`)).status, 200);
  const rules = (await sh('nft list ruleset')).out;
  assert.doesNotMatch(rules, /prueba/);
  assert.deepEqual(rules.match(/^table .*$/gm), ['table inet filtro {'], 'solo queda la tabla del escenario');
  assert.equal((await sh('getent hosts web >/dev/null && echo OK')).out, 'OK');
});
