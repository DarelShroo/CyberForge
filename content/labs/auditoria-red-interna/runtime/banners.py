#!/usr/bin/env python3
"""Emuladores de servicios del laboratorio HE01.

Cada servicio responde con el saludo (banner) de la versión que indica
servicios.json y con unas pocas respuestas de protocolo, lo justo para que
nmap -sV, ncat o curl identifiquen producto y versión. No implementa el
software real ni ninguna de sus vulnerabilidades: no hay nada explotable.
"""
import asyncio,json,sys
cfg=json.load(open(sys.argv[1]))
def mk(svc):
    kind,ver=svc["kind"],svc["banner"]
    async def h(r,w):
        try:
            if kind=="ftp":
                w.write(f"220 {ver}\r\n".encode()); await w.drain()
                while True:
                    l=await asyncio.wait_for(r.readline(),10)
                    if not l: break
                    c=l.decode(errors="ignore").strip().upper()
                    if c.startswith("QUIT"): w.write(b"221 Goodbye.\r\n"); break
                    if c.startswith("USER"): w.write(b"331 Please specify the password.\r\n")
                    elif c.startswith("PASS"): w.write(b"530 Login incorrect.\r\n")
                    elif c.startswith("SYST"): w.write(b"215 UNIX Type: L8\r\n")
                    elif c.startswith("HELP"): w.write(b"214 Help OK.\r\n")
                    else: w.write(b"530 Please login with USER and PASS.\r\n")
                    await w.drain()
            elif kind=="ssh":
                w.write(f"{ver}\r\n".encode()); await w.drain()
                await asyncio.wait_for(r.read(256),5)
            elif kind=="smtp":
                w.write(f"220 {ver}\r\n".encode()); await w.drain()
                while True:
                    l=await asyncio.wait_for(r.readline(),10)
                    if not l: break
                    c=l.decode(errors="ignore").strip().upper()
                    if c.startswith("QUIT"): w.write(b"221 closing connection\r\n"); break
                    if c.startswith(("EHLO","HELO")): w.write(f"250-{svc['host']} Hello\r\n250-SIZE 52428800\r\n250-PIPELINING\r\n250 HELP\r\n".encode())
                    elif c.startswith("HELP"): w.write(b"214-Commands supported:\r\n214 AUTH HELO EHLO MAIL RCPT DATA BDAT NOOP QUIT RSET HELP\r\n")
                    else: w.write(b"503 sender not yet given\r\n")
                    await w.drain()
            elif kind=="http":
                # Un servidor HTTP no saluda: espera la petición. Si la
                # conexión se queda muda (p. ej. la sonda NULL de nmap -sV),
                # a los 0,3 s se responde con un 400 que ya lleva la cabecera
                # Server, para que el escaneo de versiones identifique el
                # producto al instante en lugar de esperar a la sonda GET.
                try:
                    data=await asyncio.wait_for(r.read(2048),0.3)
                except asyncio.TimeoutError:
                    data=b""
                srv=f"Server: {ver}\r\n"
                if data:
                    body=svc.get("body","<html><body>OK</body></html>").encode()
                    w.write(f"HTTP/1.0 200 Document follows\r\n{srv}Content-Type: text/html; Charset=iso-8859-1\r\nContent-Length: {len(body)}\r\nConnection: close\r\n\r\n".encode()+body)
                else:
                    w.write(f"HTTP/1.0 400 Bad Request\r\n{srv}Connection: close\r\nContent-Length: 0\r\n\r\n".encode())
                await w.drain()
        except Exception: pass
        finally:
            try: w.close()
            except Exception: pass
    return h
async def main():
    for s in cfg: await asyncio.start_server(mk(s),s["ip"],s["port"])
    await asyncio.Event().wait()
asyncio.run(main())
