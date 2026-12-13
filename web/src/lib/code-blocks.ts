/**
 * Mejora el HTML de contenido (Markdown del servidor) tras montarlo:
 *  - cada bloque <pre> recibe una barra con su tipo y un botón «Copiar»;
 *  - los bloques que son órdenes de shell se marcan como «Terminal» (con $),
 *    distinguiéndolos de ficheros de configuración y salidas;
 *  - las tablas se envuelven para desplazarse en horizontal en pantallas estrechas.
 * Solo manipula el DOM ya renderizado: el contenido no cambia.
 */
import { copyText } from './utils';

// Programas que aparecen como primera palabra de una orden en el contenido del curso.
const COMMANDS = new Set(`
apt awk cat cd chage chattr chmod chown chgrp cp curl cut date dd debsums df diff dig docker du echo env exiftool export
fdisk file find fls getent getfacl gpg grep groupadd gunzip gzip head hostname icat id install ip iptables jq kill killall
last lastlog less ln ls lsof lynis md5sum mkdir mmls mount mv nc netstat nft nginx nmap oathtool openssl passwd pgrep
ping printf ps radtest rm rsync sed setfacl sha1sum sha256sum sha512sum sort ss ssh ssh-keygen sshd stat strings su sudo
systemctl tail tar tcpdump tee touch tr ufw umask umount uniq useradd userdel usermod wc wg wget which whoami xargs xxd yara
aide fsstat istat ils sqlite3 python3 base64 cmp comm crontab journalctl dmesg nslookup traceroute arp blkid lsblk
`.split(/\s+/).filter(Boolean));

function isCommandBlock(text: string): boolean {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  if (!lines.length || lines.length > 25) return false;
  let prevContinues = false;
  for (const line of lines) {
    if (prevContinues || line.startsWith('#')) { prevContinues = line.endsWith('\\'); continue; }
    const word = line.replace(/^sudo\s+/, '').split(/\s+/)[0].replace(/^.*\//, '');
    if (!COMMANDS.has(word)) return false;
    prevContinues = line.endsWith('\\');
  }
  return true;
}

const COPY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
const CHECK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';

export function enhanceContent(root: HTMLElement): void {
  root.querySelectorAll<HTMLTableElement>('table').forEach((table) => {
    if (table.parentElement?.classList.contains('table-scroll')) return;
    const wrap = document.createElement('div');
    wrap.className = 'table-scroll';
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', 'Tabla');
    table.replaceWith(wrap);
    wrap.append(table);
  });

  root.querySelectorAll<HTMLPreElement>('pre').forEach((pre) => {
    if (pre.parentElement?.classList.contains('codeblock')) return;
    const code = pre.querySelector('code');
    const text = (code?.textContent ?? pre.textContent ?? '').replace(/\n$/, '');
    const lang = code?.className.match(/language-(\w+)/)?.[1];
    const command = lang === 'bash' || lang === 'sh' || (!lang && isCommandBlock(text));
    const kind = command ? 'command' : lang === 'json' ? 'data' : 'text';
    const label = command ? 'Terminal' : lang === 'json' ? 'JSON' : 'Texto · fichero o salida';

    const block = document.createElement('figure');
    block.className = 'codeblock';
    block.dataset.kind = kind;
    const bar = document.createElement('figcaption');
    bar.className = 'codeblock-bar';
    const tag = document.createElement('span');
    tag.className = 'codeblock-kind';
    tag.textContent = label;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'codeblock-copy';
    button.innerHTML = `${COPY_ICON}<span>Copiar</span>`;
    button.setAttribute('aria-label', command ? 'Copiar las órdenes' : 'Copiar el texto');
    button.addEventListener('click', async () => {
      const ok = await copyText(text);
      button.dataset.copied = String(ok);
      button.innerHTML = ok ? `${CHECK_ICON}<span>Copiado</span>` : `${COPY_ICON}<span>No se pudo copiar</span>`;
      setTimeout(() => { button.dataset.copied = 'false'; button.innerHTML = `${COPY_ICON}<span>Copiar</span>`; }, 1800);
    });
    bar.append(tag, button);

    if (command && code) {
      // Una línea por orden, con su prompt «$» (no se copia: está en CSS).
      let continues = false;
      code.innerHTML = '';
      for (const line of text.split('\n')) {
        const span = document.createElement('span');
        span.className = continues ? 'line cont' : 'line';
        span.textContent = line;
        code.append(span);
        continues = line.trimEnd().endsWith('\\');
      }
    }
    pre.replaceWith(block);
    pre.tabIndex = 0;
    block.append(bar, pre);
  });
}
