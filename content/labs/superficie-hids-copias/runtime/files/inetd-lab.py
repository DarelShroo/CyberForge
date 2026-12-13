#!/usr/bin/env python3
"""Superservidor inetd simulado del laboratorio (la imagen no trae
openbsd-inetd). Lee /etc/inetd.conf con el formato clásico

    servicio  tipo  protocolo  wait  usuario  servidor  argumentos

y escucha en el puerto de cada línea activa (las que empiezan por # están
desactivadas). Ofrece un saludo realista de telnet, tftp y echo; no da acceso
real a nada. SIGHUP vuelve a leer la configuración, como el inetd original.
"""
import os, select, signal, socket

CONF = '/etc/inetd.conf'
BANNERS = {
    'telnet': b'\xff\xfd\x18\xff\xfd\x20Debian GNU/Linux 12\r\nsrv-intranet-01 login: ',
    'echo': None,
}
reload_flag = [True]
signal.signal(signal.SIGHUP, lambda *_: reload_flag.__setitem__(0, True))
open('/run/inetd-lab.pid', 'w').write(str(os.getpid()))
socks = {}  # (servicio, proto) -> socket


def wanted():
    out = set()
    try:
        for line in open(CONF):
            f = line.split()
            if len(f) >= 6 and not f[0].startswith('#'):
                out.add((f[0], 'udp' if f[2].startswith('udp') else 'tcp'))
    except FileNotFoundError:
        pass
    return out


def reload():
    want = wanted()
    for key in list(socks):
        if key not in want:
            socks.pop(key).close()
    for name, proto in want:
        if (name, proto) in socks:
            continue
        try:
            port = socket.getservbyname(name, proto)
        except OSError:
            continue
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM if proto == 'udp' else socket.SOCK_STREAM)
        s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        try:
            s.bind(('0.0.0.0', port))
        except OSError:
            s.close(); continue
        if proto == 'tcp':
            s.listen(8)
        socks[(name, proto)] = s


while True:
    if reload_flag[0]:
        reload_flag[0] = False
        reload()
    rmap = {s: k for k, s in socks.items()}
    try:
        ready, _, _ = select.select(list(rmap), [], [], 1)
    except (InterruptedError, ValueError):
        continue
    for s in ready:
        name, proto = rmap[s]
        try:
            if proto == 'udp':
                data, addr = s.recvfrom(2048)
                if name == 'tftp' and data[:2] == b'\x00\x01':  # RRQ: el fichero «existe»
                    s.sendto(b'\x00\x03\x00\x01' + b'# configuracion del switch de planta\n', addr)
                continue
            c, _ = s.accept()
            c.settimeout(2)
            if BANNERS.get(name):
                c.sendall(BANNERS[name])
            elif name == 'echo':
                try:
                    c.sendall(c.recv(1024))
                except OSError:
                    pass
            c.close()
        except OSError:
            pass
