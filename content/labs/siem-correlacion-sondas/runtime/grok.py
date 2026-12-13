#!/usr/bin/env python3
"""Grok para el laboratorio «Del registro al tablero» (IC07).

  python3 grok.py expandir 'PATRÓN'          -> expresión regular resultante
  python3 grok.py probar FICHERO_PATRÓN < log -> un JSON por línea (campos)

Grok es la sustitución de %{NOMBRE:campo} por (?<campo>EXPRESIÓN) con las
definiciones de logstash-patterns-core. Aquí se expanden las definiciones
habituales de ese fichero (las de abajo) y la expresión resultante la evalúa
jq con capture(), que usa Oniguruma, el mismo motor de expresiones que
Logstash (Joni es su versión en Java). Simplificación: IP equivale a IPV4
(las capturas del laboratorio no tienen IPv6). Líneas que no encajan:
{"_grokparsefailure": true, "message": …}, como hace Logstash.
"""
import json
import re
import subprocess
import sys

PATRONES = {
    "USERNAME": r"[a-zA-Z0-9._-]+",
    "USER": r"%{USERNAME}",
    "INT": r"(?:[+-]?(?:[0-9]+))",
    "BASE10NUM": r"(?<![0-9.+-])(?>[+-]?(?:(?:[0-9]+(?:\.[0-9]+)?)|(?:\.[0-9]+)))",
    "NUMBER": r"(?:%{BASE10NUM})",
    "POSINT": r"\b(?:[1-9][0-9]*)\b",
    "NONNEGINT": r"\b(?:[0-9]+)\b",
    "WORD": r"\b\w+\b",
    "NOTSPACE": r"\S+",
    "SPACE": r"\s*",
    "DATA": r".*?",
    "GREEDYDATA": r".*",
    "QUOTEDSTRING": r"(?>(?<!\\)(?>\"(?>\\.|[^\\\"]+)+\"|\"\"|(?>'(?>\\.|[^\\']+)+')|''|(?>`(?>\\.|[^\\`]+)+`)|``))",
    "IPV4": r"(?<![0-9])(?:(?:[0-1]?[0-9]{1,2}|2[0-4][0-9]|25[0-5])[.](?:[0-1]?[0-9]{1,2}|2[0-4][0-9]|25[0-5])[.](?:[0-1]?[0-9]{1,2}|2[0-4][0-9]|25[0-5])[.](?:[0-1]?[0-9]{1,2}|2[0-4][0-9]|25[0-5]))(?![0-9])",
    "IP": r"(?:%{IPV4})",
    "HOSTNAME": r"\b(?:[0-9A-Za-z][0-9A-Za-z-]{0,62})(?:\.(?:[0-9A-Za-z][0-9A-Za-z-]{0,62}))*(?:\.?|\b)",
    "IPORHOST": r"(?:%{IP}|%{HOSTNAME})",
    "MONTH": r"\b(?:[Jj]an(?:uary|uar)?|[Ff]eb(?:ruary|ruar)?|[Mm](?:a|ä)?r(?:ch|z)?|[Aa]pr(?:il)?|[Mm]a(?:y|i)?|[Jj]un(?:e|i)?|[Jj]ul(?:y|i)?|[Aa]ug(?:ust)?|[Ss]ep(?:tember)?|[Oo](?:c|k)?t(?:ober)?|[Nn]ov(?:ember)?|[Dd]e(?:c|z)(?:ember)?)\b",
    "MONTHDAY": r"(?:(?:0[1-9])|(?:[12][0-9])|(?:3[01])|[1-9])",
    "HOUR": r"(?:2[0123]|[01]?[0-9])",
    "MINUTE": r"(?:[0-5][0-9])",
    "SECOND": r"(?:(?:[0-5]?[0-9]|60)(?:[:.,][0-9]+)?)",
    "TIME": r"(?<![0-9])%{HOUR}:%{MINUTE}(?::%{SECOND})(?![0-9])",
    "SYSLOGTIMESTAMP": r"%{MONTH} +%{MONTHDAY} %{TIME}",
    "PROG": r"[\x21-\x5a\x5c\x5e-\x7e]+",
    "SYSLOGPROG": r"%{PROG:program}(?:\[%{POSINT:pid}\])?",
}
REF = re.compile(r"%\{(\w+)(?::(\w+))?(?::\w+)?\}")


class ErrorGrok(Exception):
    pass


def expandir(p, prof=0):
    if prof > 20:
        raise ErrorGrok("demasiados niveles de patrones anidados")

    def sub(m):
        nombre, campo = m.group(1), m.group(2)
        if nombre not in PATRONES:
            raise ErrorGrok(f"patrón desconocido %{{{nombre}}}")
        cuerpo = expandir(PATRONES[nombre], prof + 1)
        return f"(?<{campo}>{cuerpo})" if campo else f"(?:{cuerpo})"

    return REF.sub(sub, p)


def capturar(patron, lineas):
    """Devuelve una lista de dicts (uno por línea) o lanza ErrorGrok."""
    rx = expandir(patron)
    entrada = "".join(l.rstrip("\n") + "\n" for l in lineas)
    r = subprocess.run(["jq", "-R", "-c", "--arg", "re", rx,
                        '. as $m | ((capture($re)) // {"_grokparsefailure": true, "message": $m})'],
                       input=entrada, capture_output=True, text=True)
    if r.returncode:
        raise ErrorGrok("expresión no válida: " + r.stderr.strip().splitlines()[-1][:200])
    return [json.loads(l) for l in r.stdout.splitlines()]


def leer_patron(f):
    lineas = [l.rstrip("\n") for l in open(f, encoding="utf-8") if l.strip() and not l.lstrip().startswith("#")]
    if len(lineas) != 1:
        raise ErrorGrok(f"{f} debe tener exactamente una línea con el patrón (tiene {len(lineas)}).")
    return lineas[0]


if __name__ == "__main__":
    try:
        if sys.argv[1] == "expandir":
            print(expandir(sys.argv[2]))
        elif sys.argv[1] == "probar":
            for d in capturar(leer_patron(sys.argv[2]), sys.stdin.readlines()):
                print(json.dumps(d, ensure_ascii=False))
        else:
            raise IndexError
    except IndexError:
        print(__doc__)
        sys.exit(2)
    except ErrorGrok as e:
        print(f"grok: {e}", file=sys.stderr)
        sys.exit(1)
