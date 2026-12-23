/**
 * Terminal interactiva (PTY) de los laboratorios: lo que la consola de órdenes
 * sueltas no permite. Se resuelve el laboratorio de bastionado COMPLETO desde
 * la terminal, editando la configuración con nano y con vim pulsación a
 * pulsación, como lo haría el alumno, y la plataforma lo verifica.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { LAB, get, post, sh, check, sleep, openTerminal } = require('./helpers');

const CTRL = (k) => String.fromCharCode(k.toUpperCase().charCodeAt(0) - 64);
const ESC = '\x1b';
let term;

test.before(async () => {
  assert.equal((await post(`/labs/${LAB}/start`)).status, 200);
});
test.after(async () => {
  await term?.close().catch(() => {});
});

test('validación: identificadores y tamaños no válidos, sesión inexistente', async () => {
  assert.equal((await get('/terminal/no-valido/output?since=0')).status, 400);
  assert.equal((await get(`/terminal/${'0'.repeat(32)}/output?since=0`)).status, 404);
  assert.equal((await get(`/terminal/${'0'.repeat(32)}/output?since=-1`)).status, 400);
  assert.equal((await post(`/terminal/${'0'.repeat(32)}/input`, { data: 'x' })).status, 404);
  assert.equal((await post('/labs/no-existe/terminal', {})).status, 404);
});

test('es una TTY real con las herramientas de edición disponibles', async () => {
  term = await openTerminal(LAB, { cols: 100, rows: 30 });
  await term.waitFor(/# $/m);
  await term.instrument();
  const tty = await term.run('tty; echo "$TERM"; stty size; id -un; pwd');
  assert.match(tty.out, /\/dev\/pts\/\d+/);
  assert.match(tty.out, /xterm-256color/);
  assert.match(tty.out, /30 100/);
  assert.match(tty.out, /root\n\/root/);
  const tools = await term.run('for t in nano vim vi view less top su passwd ssh python3 sqlite3; do command -v $t >/dev/null || echo FALTA $t; done; echo "EDITOR=$EDITOR"');
  assert.doesNotMatch(tools.out, /^FALTA /m);
  assert.match(tools.out, /EDITOR=nano/);
  // La consola también los tiene (por ejemplo para ver la versión).
  assert.match((await sh('nano --version | head -1; vim --version | head -1')).out, /GNU nano[\s\S]*VIM - Vi IMproved/);
  await term.resize(132, 40);
  assert.match((await term.run('stty size')).out, /40 132/);
});

test('nano: editar sshd_config pulsación a pulsación y la comprobación lo acepta', async () => {
  assert.equal((await check('ssh-root-login')).passed, false);
  let m = term.mark();
  await term.send('nano /etc/ssh/sshd_config\r');
  await term.waitFor('GNU nano', { from: m });
  await term.waitFor('sshd_config', { from: m });
  m = term.mark();
  await term.send(CTRL('w')); // buscar
  await term.waitFor(/Search/i, { from: m });
  m = term.mark();
  await term.send('PermitRootLogin yes\r');
  await term.settle({ from: m });
  await term.send(CTRL('k')); // cortar la línea encontrada
  await term.send('PermitRootLogin no\r'); // escribir la nueva
  m = term.mark();
  await term.send(CTRL('o')); // guardar
  await term.waitFor(/File Name to Write/i, { from: m });
  m = term.mark();
  await term.send('\r');
  await term.waitFor(/Wrote \d+ lines/i, { from: m });
  await term.send(CTRL('x'));
  await term.waitFor(/__CF_READY__0__/, { from: m });
  assert.equal((await sh("grep -c '^PermitRootLogin' /etc/ssh/sshd_config")).out, '1', 'una sola directiva, en su sitio');
  const reload = await term.run('sshd -t && kill -HUP $(cat /run/sshd.pid) && sshd -T | grep -i ^permitrootlogin');
  assert.equal(reload.code, 0, reload.out);
  assert.match(reload.out, /permitrootlogin no/);
  const r = await check('ssh-root-login');
  assert.equal(r.passed, true, r.message);
});

test('vim: sustituciones con :%s, guardar con :wq y la comprobación lo acepta', async () => {
  assert.equal((await check('ssh-auth-hardening')).passed, false);
  let m = term.mark();
  await term.send('vim /etc/ssh/sshd_config\r');
  await term.waitFor(/sshd_config/, { from: m });
  await term.settle({ from: m });
  for (const sub of [':%s/^PermitEmptyPasswords .*/PermitEmptyPasswords no/', ':%s/^MaxAuthTries .*/MaxAuthTries 3/', ':%s/^X11Forwarding .*/X11Forwarding no/']) {
    m = term.mark();
    await term.send(`${ESC}${sub}\r`);
    await term.settle({ from: m });
  }
  m = term.mark();
  await term.send(`${ESC}:wq\r`);
  await term.waitFor(/__CF_READY__0__/, { from: m });
  const reload = await term.run("sshd -t && kill -HUP $(cat /run/sshd.pid) && sshd -T | grep -Ei '^(permitemptypasswords|maxauthtries|x11forwarding) ' | sort");
  assert.equal(reload.code, 0, reload.out);
  assert.match(reload.out, /maxauthtries 3\npermitemptypasswords no\nx11forwarding no/);
  const r = await check('ssh-auth-hardening');
  assert.equal(r.passed, true, r.message);
});

test('el resto del laboratorio desde la terminal: completado al 100 %', async () => {
  const kill = await term.run("kill $(ss -tlnpH 'sport = :8080' | grep -o 'pid=[0-9]*' | cut -d= -f2)");
  assert.equal(kill.code, 0, kill.out);
  assert.equal((await check('legacy-service')).passed, true);
  assert.equal((await term.run('userdel -f soporte')).code, 0);
  assert.equal((await check('uid0-accounts')).passed, true);
  assert.equal((await term.run('passwd -l invitado')).code, 0);
  assert.equal((await check('empty-passwords')).passed, true);
  assert.equal((await term.run('chmod 640 /etc/shadow')).code, 0);
  assert.equal((await check('shadow-permissions')).passed, true);
  const fin = await post(`/labs/${LAB}/finish`);
  assert.equal(fin.data.score, 100, JSON.stringify(fin.data.results));
  assert.equal(fin.data.passed, true);
});

test('programas interactivos: less, top, passwd con preguntas, Ctrl+C', async () => {
  let m = term.mark();
  await term.send('less /etc/passwd\r');
  await term.waitFor('root:x:0:0', { from: m });
  m = term.mark();
  await term.send('q');
  await term.waitFor(/__CF_READY__0__/, { from: m });

  m = term.mark();
  await term.send('top\r');
  await term.waitFor(/load average/, { from: m });
  m = term.mark();
  await term.send('q');
  await term.waitFor(/__CF_READY__0__/, { from: m });

  assert.equal((await term.run('useradd -m prueba-tty')).code, 0);
  m = term.mark();
  await term.send('passwd prueba-tty\r');
  await term.waitFor(/New password:/i, { from: m });
  await term.send('Clave.Larga-2026\r');
  await term.waitFor(/Retype new password:/i, { from: m });
  await term.send('Clave.Larga-2026\r');
  await term.waitFor(/password updated successfully[\s\S]*__CF_READY__0__/i, { from: m });
  assert.match((await sh('passwd -S prueba-tty')).out, /^prueba-tty P /);
  assert.equal((await term.run('userdel -r prueba-tty 2>/dev/null; true')).code, 0);

  m = term.mark();
  await term.send('sleep 300\r');
  await sleep(500);
  await term.send(CTRL('c'));
  await term.waitFor(/__CF_READY__130__/, { from: m });
});

test('límites: entrada demasiado grande y número máximo de sesiones', async () => {
  assert.equal((await post(`/terminal/${term.id}/input`, { data: 'x'.repeat(9000) })).status, 400);
  const extra = [];
  let refused = null;
  for (let i = 0; i < 6; i += 1) {
    const r = await post(`/labs/${LAB}/terminal`, { cols: 80, rows: 24 });
    if (r.status === 200) extra.push(r.data.id);
    else { refused = r; break; }
  }
  assert.ok(refused, 'se rechaza abrir sesiones sin límite');
  assert.equal(refused.status, 400);
  assert.match(refused.data.message, /demasiadas terminales/i);
  for (const id of extra) assert.equal((await post(`/terminal/${id}/close`)).status, 200);
  assert.equal((await get(`/terminal/${extra[0]}/output?since=0`)).status, 404, 'cerrada y eliminada');
});

test('reiniciar el laboratorio cierra las terminales del entorno anterior', async () => {
  const old = term;
  assert.equal((await post(`/labs/${LAB}/reset`)).status, 200);
  await old.done;
  assert.ok(['reset', 'gone'].includes(old.closed), `motivo: ${old.closed}`);
  assert.equal((await post(`/terminal/${old.id}/input`, { data: 'id\r' })).status, 404);
  // Una sesión nueva trabaja sobre el estado inicial.
  term = await openTerminal(LAB);
  await term.waitFor(/# $/m);
  await term.instrument();
  assert.match((await term.run("grep '^PermitRootLogin' /etc/ssh/sshd_config")).out, /PermitRootLogin yes/);
});

test('sin laboratorio preparado no se abren terminales', async () => {
  await term.close();
  term = null;
  // Preparar otro laboratorio deja este sin sesión en el entorno.
  assert.equal((await post('/labs/integrity-backup/start')).status, 200);
  const r = await post(`/labs/${LAB}/terminal`, {});
  assert.equal(r.status, 409);
  assert.equal((await post(`/labs/${LAB}/start`)).status, 200);
});
test('ssh interactivo con segundo factor: el código TOTP se teclea cuando ssh lo pide', async () => {
  const lab = 'ssh-autenticacion-fuerte';
  const spec = require('./labs/ssh-autenticacion-fuerte.json');
  assert.equal((await post(`/labs/${lab}/start`)).status, 200);
  for (const step of spec.solution) {
    for (const command of step.cmds || []) {
      const r = await post(`/labs/${lab}/exec`, { command });
      assert.equal(r.status, 200, r.data.message);
    }
  }
  term = await openTerminal(lab);
  await term.waitFor(/# $/m);
  const PROMPT = /one-time password|verification code|c[oó]digo|password/i;
  let m = term.mark();
  await term.send('ssh -o StrictHostKeyChecking=accept-new operador@127.0.0.1\r');
  await term.waitFor(PROMPT, { from: m, timeout: 20000 });
  const code = (await post(`/labs/${lab}/exec`, { command: 'oathtool --totp 3132333435363738393031323334353637383930' })).data.stdout.trim();
  assert.match(code, /^\d{6}$/);
  m = term.mark();
  await term.send(`${code}\r`);
  await term.waitFor(/operador@[\w-]+:~\$ $/m, { from: m, timeout: 20000 });
  m = term.mark();
  await term.send('id -un; exit\r');
  await term.waitFor(/logout[\s\S]*root@[\w-]+:~# $/m, { from: m, timeout: 15000 });
  // Un código incorrecto no da acceso.
  m = term.mark();
  await term.send('ssh operador@127.0.0.1\r');
  await term.waitFor(PROMPT, { from: m, timeout: 20000 });
  const m2 = term.mark();
  await term.send('000000\r');
  await term.waitFor(/password|code|denied/i, { from: m2, timeout: 20000 });
  await term.send('\x03');
  await term.waitFor(/root@[\w-]+:~# $/m, { from: m2, timeout: 15000 });
  assert.doesNotMatch(term.text().slice(m2), /operador@[\w-]+:~\$/);
  await term.close();
  term = null;
  assert.equal((await post(`/labs/${LAB}/start`)).status, 200);
});

// Al final: estas pruebas usan otro laboratorio (el que recibe NET_ADMIN) y otra máquina.
const FW_LAB = 'cortafuegos-dmz';
test('cortafuegos desde la terminal: preparación', async () => {
  await term?.close().catch(() => {});
  assert.equal((await post(`/labs/${FW_LAB}/start`)).status, 200);
  term = await openTerminal(FW_LAB, { cols: 100, rows: 30 });
  await term.waitFor(/# $/m);
  await term.instrument();
});

test('cortafuegos desde la terminal: se confirma si la plataforma sigue llegando', async () => {
  const before = term.firewall.length;
  const r = await term.run('nft add table inet prueba_terminal');
  assert.equal(r.code, 0, r.out);
  const deadline = Date.now() + 10000;
  while (term.firewall.length === before && Date.now() < deadline) await sleep(200);
  assert.ok(term.firewall.length > before, 'la plataforma recibe el aviso del cambio');
  assert.equal(term.firewall.at(-1), true, 'cambio confirmado');
  await sleep(23000); // más que el plazo de reversión
  assert.match((await sh('nft list tables', FW_LAB)).out, /prueba_terminal/, 'el cambio confirmado se conserva');
  await term.run('nft delete table inet prueba_terminal');
});

test('cortafuegos desde la terminal: si deja fuera a la plataforma, se revierte solo', async () => {
  const m = term.mark();
  // Corta las conexiones nuevas al agente: ni la terminal ni la plataforma llegan.
  await term.send("nft add table inet corte && nft add chain inet corte entrada '{ type filter hook input priority -50; policy accept; }' && nft add rule inet corte entrada tcp dport 7070 ct state new drop\r");
  await term.waitFor(/revertido/, { from: m, timeout: 60000 });
  await term.waitFor(/__CF_READY__\d+__/, { from: m, timeout: 20000 });
  assert.doesNotMatch((await sh('nft list tables', FW_LAB)).out, /corte/, 'reglas anteriores restauradas');
  const r = await term.run('echo sigo-aqui');
  assert.match(r.out, /sigo-aqui/, 'la misma sesión sigue funcionando');
});
