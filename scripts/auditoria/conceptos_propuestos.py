#!/usr/bin/env python3
"""Lista curada de conceptos para la biblioteca, con evidencia en CETI (solo lectura).

Para cada concepto propuesto: apariciones por unidad en CETI (patrones de
búsqueda sin distinguir mayúsculas, salvo siglas) y ficha existente (id, nombre
o alias). Escribe docs/auditoria/datos/conceptos-propuestos.json.
"""
import json, re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
INV = json.loads((ROOT / "docs/curso/inventario.json").read_text())
CACHE = ROOT / ".cache/curso/text"
COD = {"network-system-hardening": "BRS", "secure-deployment": "PPS", "ethical-hacking": "HE",
       "digital-forensics": "AFI", "cybersecurity-incidents": "IC", "cybersecurity-regulations": "NDC"}
# (id propuesto, categoría, patrones; los que empiezan por "=" distinguen mayúsculas)
P = [
 # organizaciones y marcos
 ("csirt", "organizaciones", ["=CSIRT"]), ("ccn-cert", "organizaciones", ["CCN-CERT"]), ("enisa", "organizaciones", ["=ENISA"]),
 ("cnpic", "organizaciones", ["=CNPIC"]), ("owasp", "organizaciones", ["=OWASP"]), ("asvs", "estandares", ["=ASVS"]),
 ("owasp-top-10", "estandares", ["owasp top ?10", "top ?10"]), ("iso-27001", "estandares", ["27001"]), ("sgsi", "estandares", ["=SGSI", "sistema de gesti.n de (la )?seguridad de la informaci.n"]),
 ("iso-27002", "estandares", ["27002"]), ("iso-22301", "estandares", ["22301", "22\\.301"]), ("iso-31000", "estandares", ["31000", "31\\.000"]),
 ("iso-37001", "estandares", ["37001", "37\\.001"]), ("iso-37301-19600", "estandares", ["19600", "19\\.600", "37301"]), ("une-19601", "estandares", ["19601", "19\\.601"]),
 ("magerit", "estandares", ["magerit"]), ("pilar", "herramientas", ["=PILAR"]), ("mitre-attack", "estandares", ["att&ck", "mitre"]), ("cyber-kill-chain", "estandares", ["kill chain"]),
 ("cvss", "estandares", ["=CVSS"]), ("cve", "estandares", ["=CVE"]), ("cwe", "estandares", ["=CWE"]), ("rfc-3227", "estandares", ["3227"]),
 # normativa
 ("rgpd", "normativa", ["=RGPD", "=GDPR"]), ("lopdgdd", "normativa", ["=LOPDGDD", "=LOPD", "ley org.nica 3/2018"]), ("lssi", "normativa", ["=LSSI"]),
 ("ens", "normativa", ["esquema nacional de seguridad", "=ENS"]), ("nis2", "normativa", ["=NIS2", "=NIS ", "directiva nis"]), ("ley-pic", "normativa", ["infraestructuras cr.ticas", "ley pic"]),
 ("compliance-officer", "normativa", ["compliance officer"]), ("compliance-penal", "normativa", ["compliance penal", "responsabilidad penal"]),
 ("dpd", "normativa", ["=DPO", "=DPD", "delegado de protecci.n de datos"]), ("eipd", "normativa", ["=EIPD", "=PIA", "evaluaci.n de impacto"]),
 ("privacidad-diseno", "normativa", ["privacidad (desde el|por) dise.o", "privacy by design"]), ("dora", "normativa", ["=DORA"]),
 # protocolos y redes
 ("snmp", "redes", ["=SNMP"]), ("ldap", "redes", ["=LDAP"]), ("kerberos", "identidad", ["kerberos"]), ("radius", "identidad", ["=RADIUS"]),
 ("tacacs", "identidad", ["tacacs"]), ("ntlm", "identidad", ["=NTLM"]), ("oauth", "identidad", ["oauth"]), ("sso", "identidad", ["=SSO", "single sign"]),
 ("otp", "identidad", ["=OTP", "=TOTP"]), ("pki", "criptografia", ["=PKI", "infraestructura de clave p.blica"]), ("rdp", "redes", ["=RDP"]),
 ("smb", "redes", ["=SMB"]), ("ipsec", "redes", ["ipsec"]), ("vpn", "redes", ["=VPN"]), ("nat", "redes", ["=NAT"]), ("hsts", "aplicaciones", ["=HSTS"]),
 ("csp", "aplicaciones", ["content security policy", "=CSP"]), ("captcha", "aplicaciones", ["captcha"]), ("wpa3", "redes", ["=WPA3", "=WPA2"]),
 ("arp-spoofing", "ataques", ["arp spoofing", "envenenamiento arp", "arp poisoning"]), ("mitm", "ataques", ["=MITM", "man.in.the.middle", "intermediario"]),
 # tecnologías de seguridad
 ("soar", "operaciones", ["=SOAR"]), ("xdr", "operaciones", ["=XDR"]), ("hids", "operaciones", ["=HIDS"]), ("nids", "operaciones", ["=NIDS"]),
 ("dlp", "arquitectura", ["=DLP"]), ("casb", "arquitectura", ["=CASB"]), ("nac", "arquitectura", ["=NAC"]), ("waf", "arquitectura", ["=WAF"]),
 ("ngfw", "arquitectura", ["=NGFW", "pr.xima generaci.n"]), ("mdm", "arquitectura", ["=MDM"]), ("byod", "arquitectura", ["=BYOD"]),
 ("honeypot", "operaciones", ["honeypot"]), ("ioc", "operaciones", ["=IOC", "=IOCs", "indicadores de compromiso"]), ("misp", "operaciones", ["misp"]),
 ("apt", "amenazas", ["=APT"]), ("osint", "operaciones", ["=OSINT"]), ("dfir", "forense", ["=DFIR"]), ("shadow-it", "arquitectura", ["shadow it"]),
 ("ot-ics-scada", "arquitectura", ["=SCADA", "=ICS", "=OT "]), ("iot", "arquitectura", ["=IoT"]), ("cloud-modelos", "arquitectura", ["=IaaS", "=PaaS", "=SaaS"]),
 ("devops", "despliegue", ["devops"]), ("devsecops", "despliegue", ["devsecops"]), ("ci-cd", "despliegue", ["integraci.n continua", "=CI/CD"]),
 ("contenedor", "despliegue", ["contenedor"]), ("kubernetes", "despliegue", ["kubernetes"]), ("control-versiones", "despliegue", ["control de versiones", "\\bgit\\b"]),
 ("sandbox", "aplicaciones", ["sandbox"]), ("xss", "ataques", ["=XSS", "cross.site scripting"]), ("csrf", "ataques", ["=CSRF", "=XSRF"]), ("ssrf", "ataques", ["=SSRF"]),
 ("rat", "amenazas", ["=RAT", "remote access trojan"]), ("ransomware", "amenazas", ["ransomware"]), ("phishing", "amenazas", ["phishing", "phising"]),
 ("fuerza-bruta", "ataques", ["fuerza bruta", "brute.force"]), ("tablas-rainbow", "ataques", ["rainbow"]), ("pivoting", "ataques", ["pivot"]),
 ("escalada-privilegios", "ataques", ["escalada de privilegios", "privilege escalation"]), ("deep-dark-web", "fundamentos", ["dark ?web", "deep ?web", "darknet"]),
 ("tor", "herramientas", ["\\btor\\b"]), ("llm", "fundamentos", ["=LLM", "large language model", "chatgpt"]), ("ia", "fundamentos", ["inteligencia artificial"]),
 # forense
 ("cadena-custodia", "forense", ["cadena de custodia"]), ("orden-volatilidad", "forense", ["orden de volatilidad", "volatilidad"]), ("linea-temporal", "forense", ["l.nea temporal", "timeline"]),
 ("bloqueador-escritura", "forense", ["bloqueador de escritura", "write.block"]), ("imagen-forense", "forense", ["imagen forense", "\\bdd\\b", "\\.e01"]),
 ("informe-pericial", "forense", ["informe pericial", "perito"]), ("jtag-chip-off", "forense", ["jtag", "chip.off"]), ("adquisicion-logica-fisica", "forense", ["adquisici.n (l.gica|f.sica)", "extracci.n (l.gica|f.sica)"]),
 # herramientas
 ("nmap", "herramientas", ["nmap"]), ("wireshark", "herramientas", ["wireshark"]), ("tcpdump", "herramientas", ["tcpdump"]), ("metasploit", "herramientas", ["metasploit", "meterpreter", "msfvenom"]),
 ("burp-suite", "herramientas", ["burp"]), ("owasp-zap", "herramientas", ["\\bzap\\b"]), ("sqlmap", "herramientas", ["sqlmap"]), ("hydra", "herramientas", ["\\bhydra\\b"]),
 ("john-the-ripper", "herramientas", ["john the ripper", "\\bjohn\\b"]), ("hashcat", "herramientas", ["hashcat"]), ("aircrack-ng", "herramientas", ["aircrack", "airodump", "aireplay"]),
 ("volatility", "herramientas", ["volatility"]), ("autopsy-sleuthkit", "herramientas", ["autopsy", "sleuth ?kit"]), ("ftk", "herramientas", ["\\bftk\\b"]), ("cellebrite", "herramientas", ["cellebrite"]),
 ("snort", "herramientas", ["snort"]), ("suricata", "herramientas", ["suricata"]), ("elk-elastic", "herramientas", ["elasticsearch", "kibana", "logstash", "\\belk\\b"]), ("splunk", "herramientas", ["splunk"]),
 ("wazuh-ossec", "herramientas", ["wazuh", "ossec"]), ("nessus-openvas", "herramientas", ["nessus", "openvas"]), ("shodan", "herramientas", ["shodan"]), ("maltego", "herramientas", ["maltego"]),
 ("theharvester", "herramientas", ["theharvester"]), ("docker", "herramientas", ["docker"]), ("jenkins", "herramientas", ["jenkins"]), ("ansible", "herramientas", ["ansible"]),
 ("apktool-jadx", "herramientas", ["apktool", "jadx", "dex2jar"]), ("frida", "herramientas", ["frida"]), ("mobsf", "herramientas", ["mobsf"]), ("adb", "herramientas", ["=adb", "android debug bridge"]),
 ("dvwa", "herramientas", ["=DVWA"]), ("selenium", "herramientas", ["selenium"]), ("aide", "herramientas", ["\\baide\\b"]), ("fail2ban", "herramientas", ["fail2ban"]), ("lynis", "herramientas", ["lynis"]),
 ("yara", "herramientas", ["\\byara\\b"]), ("chaos-engineering", "despliegue", ["chaos", "simulaci.n de fallos"]),
]


def main():
    alias = {}
    for f in (ROOT / "content/concepts").glob("*.json"):
        if f.name == "library.json":
            continue
        for c in json.loads(f.read_text())["concepts"]:
            for n in [c["id"], c["name"], *c.get("aliases", [])]:
                alias[re.sub(r"[^a-z0-9]", "", n.lower())] = c["id"]
    textos = []
    for f in INV["files"]:
        if f["format"] != "pdf" or "garcia_muelas" in f["name"] or f["subject"] not in COD:
            continue
        p = CACHE / f"{f['sha256']}.txt"
        m = re.match(r"(\d+)-", f.get("unit") or "")
        u = f"{COD[f['subject']]}0{m.group(1)}" if m else COD[f["subject"]]
        if p.exists():
            t = p.read_text(errors="replace")
            textos.append((u, t, t.lower()))
    out = []
    for cid, cat, pats in P:
        por_u = defaultdict(int)
        for u, t, low in textos:
            for pat in pats:
                if pat.startswith("="):
                    por_u[u] += len(re.findall(rf"(?<![A-Za-z]){re.escape(pat[1:].strip())}(?![a-z])", t))
                else:
                    por_u[u] += len(re.findall(pat, low))
        por_u = {k: v for k, v in sorted(por_u.items()) if v}
        existente = alias.get(re.sub(r"[^a-z0-9]", "", cid)) or next((alias[k] for k in (re.sub(r"[^a-z0-9]", "", p.lstrip("=").lower()) for p in pats) if k in alias), None)
        out.append({"id": cid, "categoria": cat, "apariciones": sum(por_u.values()), "unidades": por_u, "ficha_existente": existente})
    (ROOT / "docs/auditoria/datos/conceptos-propuestos.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
    falt = [x for x in out if not x["ficha_existente"] and x["apariciones"]]
    print(f"{len(out)} propuestos; {sum(1 for x in out if x['ficha_existente'])} con ficha; {len(falt)} sin ficha con evidencia; {sum(1 for x in out if not x['apariciones'])} sin aparición en CETI")
    for x in out:
        print(f"{x['id']}:{x['apariciones']}:{len(x['unidades'])}:{x['ficha_existente'] or '-'}", end="  ")


if __name__ == "__main__":
    main()
