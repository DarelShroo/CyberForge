/**
 * Órdenes que la consola (sin TTY) debe abrir en la terminal interactiva.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const load = () => import(pathToFileURL(path.join(__dirname, '../web/src/lib/terminal-commands.mjs')).href);

test('editores, paginadores y programas a pantalla completa van a la terminal', async () => {
  const { needsTerminal } = await load();
  for (const c of ['nano /etc/ssh/sshd_config', 'vim /etc/pam.d/sshd', 'vi x', '/usr/bin/vim x', 'less /var/log/auth.log', 'top', 'man sshd_config', 'crontab -e', 'visudo']) {
    assert.equal(needsTerminal(c), true, c);
  }
});

test('shells, su, passwd y ssh solo cuando esperan al usuario', async () => {
  const { needsTerminal } = await load();
  const interactive = ['su - ana', 'passwd ana', 'passwd', 'ssh operador@127.0.0.1', 'ssh -i /root/.ssh/id_ed25519 operador@127.0.0.1', 'python3', 'bash', 'sqlite3 /srv/app.db'];
  const oneShot = ['su -c id ana', 'passwd -l invitado', 'passwd -S ana', 'ssh -o BatchMode=yes operador@127.0.0.1 true',
    'ssh operador@127.0.0.1 id', 'python3 -c "print(1)"', 'bash script.sh', "sqlite3 app.db 'select 1'", 'echo hola | less', 'nano --version > /tmp/v'];
  for (const c of interactive) assert.equal(needsTerminal(c), true, c);
  for (const c of oneShot) assert.equal(needsTerminal(c), false, c);
});

test('las órdenes habituales de los laboratorios siguen en la consola', async () => {
  const { needsTerminal } = await load();
  for (const c of ["sed -i 's/^PermitRootLogin .*/PermitRootLogin no/' /etc/ssh/sshd_config", 'sshd -T', 'nft list ruleset', 'cat /etc/passwd', 'ss -tlnp']) {
    assert.equal(needsTerminal(c), false, c);
  }
});
