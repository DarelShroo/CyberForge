#!/usr/bin/env python3
"""Genera las capturas del laboratorio «Reglas de IDS para la DMZ» (IC06).

  python3 pcapgen.py <directorio-capturas> <directorio-estado>

Escribe tres pcap deterministas con tramas Ethernet/IPv4 completas
(checksums correctos y sesiones TCP con su saludo en tres pasos, para que el
IDS reconstruya los flujos y analice HTTP) y un esperado.json con el número
de paquete (pcap_cnt, desde 1) de cada categoría.

Topología ficticia: DMZ 172.16.10.0/24 con WebServer 172.16.10.10 y
DBServer 172.16.10.20; red externa 192.168.1.0/24 (SOC 192.168.1.50) y
direcciones de documentación de «Internet».
"""
import json
import struct
import sys

WEB, DB = "172.16.10.10", "172.16.10.20"


def csum(b):
    if len(b) % 2:
        b += b"\0"
    s = sum(struct.unpack(f"!{len(b)//2}H", b))
    while s >> 16:
        s = (s & 0xFFFF) + (s >> 16)
    return ~s & 0xFFFF


def ip4(a):
    return bytes(int(x) for x in a.split("."))


class Cap:
    def __init__(self):
        self.pk = []
        self.t = 1796018400.0  # 2026-12-01 08:00 UTC
        self.ident = 1000
        self.cat = {}

    def add(self, src, dst, proto, payload, cat=None):
        self.ident += 1
        hdr = struct.pack("!BBHHHBBH4s4s", 0x45, 0, 20 + len(payload), self.ident, 0x4000, 64, proto, 0, ip4(src), ip4(dst))
        hdr = hdr[:10] + struct.pack("!H", csum(hdr)) + hdr[12:]
        eth = b"\x02\x00\x00\x00\x00\x02" + b"\x02\x00\x00\x00\x00\x01" + b"\x08\x00"
        self.t += 0.01
        self.pk.append((self.t, eth + hdr + payload))
        if cat:
            self.cat.setdefault(cat, []).append(len(self.pk))

    def ping(self, src, dst, n, cat_req=None, cat_rep=None):
        for s in range(1, n + 1):
            for (a, b, ty, c) in ((src, dst, 8, cat_req), (dst, src, 0, cat_rep)):
                body = struct.pack("!BBHHH", ty, 0, 0, 0x4321, s) + b"cyberforge-ping-0123456789abcdef"
                body = body[:2] + struct.pack("!H", csum(body)) + body[4:]
                self.add(a, b, 1, body, c)

    def _tcp(self, src, dst, sp, dp, seq, ack, flags, data=b"", cat=None):
        off = 5 << 4
        h = struct.pack("!HHIIBBHHH", sp, dp, seq, ack, off, flags, 64240, 0, 0)
        ph = ip4(src) + ip4(dst) + struct.pack("!BBH", 0, 6, len(h) + len(data))
        h = h[:16] + struct.pack("!H", csum(ph + h + data)) + h[18:]
        self.add(src, dst, 6, h + data, cat)

    def tcp(self, cli, srv, sp, dp, turns, cat_syn=None, cat_data=None, refused=False):
        """turns: lista de (de_cliente: bool, datos). cat_data marca el primer
        envío del cliente con datos."""
        S, A, P, F, R = 0x02, 0x10, 0x08, 0x01, 0x04
        c, s = 10000 + sp, 50000 + dp
        self._tcp(cli, srv, sp, dp, c, 0, S, cat=cat_syn)
        if refused:
            self._tcp(srv, cli, dp, sp, 0, c + 1, R | A)
            return
        self._tcp(srv, cli, dp, sp, s, c + 1, S | A)
        c += 1; s += 1
        self._tcp(cli, srv, sp, dp, c, s, A)
        marcado = False
        for de_cli, d in turns:
            if de_cli:
                k = cat_data if (cat_data and not marcado) else None
                marcado = True
                self._tcp(cli, srv, sp, dp, c, s, P | A, d, cat=k); c += len(d)
                self._tcp(srv, cli, dp, sp, s, c, A)
            else:
                self._tcp(srv, cli, dp, sp, s, c, P | A, d); s += len(d)
                self._tcp(cli, srv, sp, dp, c, s, A)
        self._tcp(cli, srv, sp, dp, c, s, F | A); c += 1
        self._tcp(srv, cli, dp, sp, s, c, F | A); s += 1
        self._tcp(cli, srv, sp, dp, c, s, A)

    def write(self, path):
        with open(path, "wb") as f:
            f.write(struct.pack("<IHHiIII", 0xA1B2C3D4, 2, 4, 0, 0, 65535, 1))
            for t, b in self.pk:
                f.write(struct.pack("<IIII", int(t), int((t % 1) * 1e6), len(b), len(b)) + b)


def http(cap, cli, sp, uri, cat_syn="http_syn", cat_data=None):
    req = f"GET {uri} HTTP/1.1\r\nHost: {WEB}\r\nUser-Agent: Mozilla/5.0 (X11; Linux x86_64)\r\nAccept: */*\r\n\r\n".encode()
    body = b"<html><body>CyberForge WebServer</body></html>"
    resp = b"HTTP/1.1 200 OK\r\nServer: Apache/2.4.57 (Debian)\r\nContent-Type: text/html\r\nContent-Length: " + str(len(body)).encode() + b"\r\n\r\n" + body
    cap.tcp(cli, WEB, sp, 80, [(True, req), (False, resp)], cat_syn, cat_data)
    if cat_data:
        cap.cat.setdefault(cat_data + "_flujos", []).append(f"{cli}:{sp}")


def ssh(cap, cli, srv, sp, cat_syn=None, refused=False):
    cap.tcp(cli, srv, sp, 22, [(False, b"SSH-2.0-OpenSSH_9.2p1 Debian-2+deb12u3\r\n"), (True, b"SSH-2.0-OpenSSH_9.6\r\n")], cat_syn, refused=refused)


def mysql(cap, cli, sp):
    cap.tcp(cli, DB, sp, 3306, [(False, b"\x4a\x00\x00\x00\x0a8.0.36\x00"), (True, b"\x20\x00\x00\x01\x85\xa6")])


def pruebas(ext, ext2, inet, n_out, n_in):
    c = Cap()
    c.ping(WEB, inet, n_out, "ping_salida", "ping_salida_resp")
    c.ping(ext, WEB, n_in, "ping_entrada", "ping_entrada_resp")
    c.ping(DB, WEB, 2, "ping_interno", "ping_interno")
    ssh(c, ext, WEB, 41022, "ssh_syn")
    ssh(c, ext2, WEB, 41023, "ssh_syn")
    ssh(c, ext, DB, 41024, "ssh_otro")
    http(c, ext, 42080, "/index.html")
    http(c, ext2, 42081, "/phpmyadmin/", cat_data="phpmyadmin")
    http(c, ext, 42082, "/blog/instalar-phpmyadmin-en-debian.html")
    http(c, ext, 42083, "/phpMyAdmin/index.php", cat_data="phpmyadmin")
    mysql(c, WEB, 43306)
    return c


def incidente():
    c = Cap()
    atac, soc = "203.0.113.66", "192.168.1.50"
    http(c, soc, 44000, "/index.html")
    c.ping(atac, WEB, 4, "ping_entrada", "ping_entrada_resp")
    for i in range(27):
        ssh(c, atac, WEB, 45000 + i, "ssh_syn")
    ssh(c, soc, WEB, 46000, "ssh_syn")
    http(c, "198.51.100.23", 44001, "/blog/")
    http(c, atac, 44002, "/phpmyadmin/", cat_data="phpmyadmin")
    http(c, atac, 44003, "/phpmyadmin/index.php?route=/server/sql", cat_data="phpmyadmin")
    c.ping(WEB, "198.51.100.1", 1, "ping_salida", "ping_salida_resp")
    return c


if __name__ == "__main__":
    caps, estado = sys.argv[1], sys.argv[2]
    esperado = {}
    for nombre, cap, dst in (
        ("pruebas", pruebas("192.168.1.50", "192.168.1.51", "198.51.100.20", 3, 2), f"{caps}/pruebas.pcap"),
        ("variante", pruebas("203.0.113.40", "198.51.100.77", "192.0.2.15", 2, 4), f"{estado}/variante.pcap"),
        ("incidente", incidente(), f"{caps}/captura-incidente.pcap"),
    ):
        cap.write(dst)
        esperado[nombre] = {"ruta": dst, "cat": cap.cat}
    json.dump(esperado, open(f"{estado}/esperado.json", "w"), indent=1)
