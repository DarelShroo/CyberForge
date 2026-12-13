#!/usr/bin/env python3
"""Candidatos a ficha de la biblioteca de conceptos a partir de CETI (solo lectura).

Cuenta siglas (2-8 caracteres en mayúsculas, con dígitos o '&') y nombres de
herramientas conocidas en los PDF de contenidos, enunciados, exámenes y material
complementario (excluye las tareas resueltas del autor de la recopilación) y las
cruza con los conceptos existentes (id, nombre y alias). Escribe
docs/auditoria/datos/conceptos-candidatos.json.
"""
import json, re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
INV = json.loads((ROOT / "docs/curso/inventario.json").read_text())
CACHE = ROOT / ".cache/curso/text"
COD = {"network-system-hardening": "BRS", "secure-deployment": "PPS", "ethical-hacking": "HE",
       "digital-forensics": "AFI", "cybersecurity-incidents": "IC", "cybersecurity-regulations": "NDC"}
HERRAMIENTAS = """nmap wireshark tcpdump metasploit msfvenom meterpreter volatility autopsy sleuthkit ftk encase cellebrite
burp zap sqlmap nikto dirb gobuster hydra john hashcat aircrack airodump aireplay wifite reaver kismet bettercap ettercap
responder mimikatz maltego shodan theharvester recon-ng spiderfoot tor snort suricata zeek splunk elasticsearch kibana
logstash wazuh ossec ossim misp thehive cortex pfsense opnsense iptables nftables ufw fail2ban lynis aide tripwire openvas
nessus nexpose qualys docker kubernetes jenkins gitlab github ansible terraform vagrant puppet chef selenium apktool jadx
frida mobsf adb drozer objection openssl gpg veracrypt bitlocker luks yara clamav virustotal cuckoo ghidra ida radare2
openvpn wireguard ipsec strongswan freeradius kerberos ldap
""".split()
EXCLUIR = set("PDF FP CETI RA BOE BOC UD OK II III IV VI VII VIII IX XI XII TFM PP UE CE ES EN EEUU USA UK CV PC TV GB MB KB TB".split())


def main():
    conceptos = {}
    for f in (ROOT / "content/concepts").glob("*.json"):
        if f.name == "library.json":
            continue
        for c in json.loads(f.read_text())["concepts"]:
            for n in [c["id"], c["name"], *c.get("aliases", [])]:
                conceptos[n.lower()] = c["id"]
                for tok in re.findall(r"\b[A-Z][A-Z0-9&]{1,7}\b", n):
                    conceptos.setdefault(tok.lower(), c["id"])
    cuenta = defaultdict(lambda: defaultdict(int))
    for f in INV["files"]:
        if f["format"] != "pdf" or "garcia_muelas" in f["name"] or f["subject"] not in COD:
            continue
        p = CACHE / f"{f['sha256']}.txt"
        if not p.exists():
            continue
        t = p.read_text(errors="replace")
        m = re.match(r"(\d+)-", f.get("unit") or "")
        u = f"{COD[f['subject']]}0{m.group(1)}" if m else COD[f["subject"]]
        for s in re.findall(r"\b[A-Z][A-Z0-9&]{1,7}\b", t):
            if s not in EXCLUIR and not s.isdigit() and not re.fullmatch(r"[A-Z]\d+", s):
                cuenta[s][u] += 1
        low = t.lower()
        for h in HERRAMIENTAS:
            n = len(re.findall(rf"\b{re.escape(h)}\b", low))
            if n:
                cuenta[h][u] += n
    filas = []
    for term, por_u in cuenta.items():
        total = sum(por_u.values())
        if total < 4 and term not in HERRAMIENTAS:
            continue
        filas.append({"termino": term, "total": total, "unidades": dict(sorted(por_u.items())),
                      "n_unidades": len(por_u), "concepto_existente": conceptos.get(term.lower())})
    filas.sort(key=lambda x: (-x["n_unidades"], -x["total"]))
    (ROOT / "docs/auditoria/datos/conceptos-candidatos.json").write_text(json.dumps(filas, ensure_ascii=False, indent=1) + "\n")
    ex = sum(1 for x in filas if x["concepto_existente"])
    print(f"{len(filas)} candidatos; {ex} ya tienen ficha")
    print(" ".join(f"{x['termino']}({x['total']}/{x['n_unidades']}{'*' if x['concepto_existente'] else ''})" for x in filas[:260]))


if __name__ == "__main__":
    main()
