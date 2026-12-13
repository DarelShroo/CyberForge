#!/usr/bin/env python3
"""Receptor syslog mínimo del laboratorio (sustituye a rsyslog, que la imagen
no trae): escucha en /dev/log y escribe con el formato habitual de Debian en
/var/log/auth.log (facilidades auth y authpriv) o /var/log/syslog (el resto)."""
import os, socket, time, re

PATH = '/dev/log'
try:
    os.unlink(PATH)
except FileNotFoundError:
    pass
s = socket.socket(socket.AF_UNIX, socket.SOCK_DGRAM)
s.bind(PATH)
os.chmod(PATH, 0o666)
host = socket.gethostname()
while True:
    data = s.recv(8192).decode('utf-8', 'replace').rstrip('\n\x00')
    m = re.match(r'<(\d+)>(.*)', data, re.S)
    pri, msg = (int(m.group(1)), m.group(2)) if m else (13, data)
    facility = pri >> 3
    # Quita la marca de tiempo que añade el cliente (formato BSD), si la trae.
    msg = re.sub(r'^[A-Z][a-z]{2} [ \d]\d \d\d:\d\d:\d\d ', '', msg)
    dest = '/var/log/auth.log' if facility in (4, 10) else '/var/log/syslog'
    with open(dest, 'a') as f:
        f.write(f"{time.strftime('%b %e %H:%M:%S')} {host} {msg}\n")
