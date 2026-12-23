#!/usr/bin/env python3
"""Comprobaciones del laboratorio «Auditoría de permisos del servidor de I+D» (BRS08).

  python3 verificar.py <actividad>

Cada comprobación mira el estado real del sistema y, cuando se trata de
permisos, lo prueba además como los usuarios sin privilegios (su <usuario>).
Imprime el detalle; la última línea es el mensaje para el alumno.
"""
import os
import re
import stat
import subprocess
import sys
from pathlib import Path

SISTEMA = ["/usr/bin/passwd", "/usr/bin/su"]
PLANTADOS = ["/opt/lab/bin/find", "/opt/lab/mantenimiento/env", "/srv/herramientas/bin/visor"]
INFORME = Path("/root/auditoria")


class Falla(Exception):
    pass


def como(usuario, orden):
    r = subprocess.run(["su", "-s", "/bin/sh", usuario, "-c", orden], capture_output=True, text=True)
    return r.returncode == 0


def bits(p):
    m = os.stat(p).st_mode
    return m & (stat.S_ISUID | stat.S_ISGID)


def suid():
    f = INFORME / "suid-gtfobins.txt"
    if not f.is_file():
        raise Falla(f"No existe {f}: guarda ahí las rutas de los ficheros SUID/SGID que aparecen en GTFOBins (mkdir -p {INFORME}).")
    texto = f.read_text()
    falta = [p for p in PLANTADOS if p not in texto]
    if falta:
        raise Falla(f"Al informe le faltan {len(falta)} fichero(s) SUID/SGID peligrosos (por ejemplo {falta[0].rsplit('/', 1)[0]}/…). "
                    "Busca en todo el sistema: find / -xdev -perm /6000 -type f.")
    for p in SISTEMA:
        if p in texto:
            raise Falla(f"{p} es un SUID legítimo del sistema y no tiene función SUID en GTFOBins: no es un hallazgo.")
    for p in SISTEMA:
        if not os.path.exists(p) or not os.stat(p).st_mode & stat.S_ISUID:
            raise Falla(f"Has quitado el SUID de {p}: es necesario para que los usuarios cambien su contraseña o su identidad. Restáuralo (chmod u+s {p}).")
    for p in PLANTADOS:
        if os.path.exists(p) and bits(p):
            raise Falla(f"{p} sigue teniendo el bit {'SUID' if os.stat(p).st_mode & stat.S_ISUID else 'SGID'}: quítalo (chmod u-s,g-s) o elimina la copia.")
    extra = subprocess.run("find / -xdev \\( -path /proc -o -path /sys \\) -prune -o -type f -perm /6000 -print 2>/dev/null",
                           shell=True, capture_output=True, text=True).stdout.split()
    raros = [p for p in extra if not p.startswith(("/usr/bin/", "/usr/sbin/", "/usr/lib/", "/usr/libexec/", "/opt/cyberforge/"))]
    if raros:
        raise Falla(f"Quedan ficheros SUID/SGID fuera de las rutas del sistema: {', '.join(raros[:3])}.")
    print("SUID/SGID fuera de las rutas del sistema: ninguno")
    return "Correcto: informe con los tres binarios de GTFOBins y ninguno conserva el SUID/SGID."


def escritura():
    # La carpeta compartida (ACL con «otros») se trata en su propia actividad.
    out = subprocess.run("find / -xdev \\( -path /proc -o -path /sys -o -path /dev -o -path /srv/idi/compartido \\) -prune -o -type d -perm -0002 ! -perm -1000 -print 2>/dev/null",
                         shell=True, capture_output=True, text=True).stdout.split()
    if out:
        raise Falla(f"Quedan directorios con escritura para todos y sin bit sticky: {', '.join(out[:3])}.")
    script = "/opt/lab/mantenimiento/tareas/limpieza.sh"
    tareas = os.path.dirname(script)
    if not os.path.exists(script):
        raise Falla(f"Has borrado {script}: es la tarea de limpieza que ejecuta root cada noche. Corrige sus permisos en lugar de borrarla.")
    for p in (tareas, script):
        st = os.stat(p)
        if st.st_uid != 0 or st.st_mode & 0o022:
            raise Falla(f"{p} lo ejecuta root desde cron, así que solo root debe poder modificarlo (propietario root y sin escritura para grupo ni otros).")
    if como("becario", f"echo id >> {script}") or como("becario", f"touch {tareas}/x"):
        raise Falla("becario todavía puede modificar la tarea que ejecuta root: sería una escalada de privilegios inmediata.")
    if not como("investigadora", "touch /srv/idi/exportaciones/prueba && rm /srv/idi/exportaciones/prueba"):
        raise Falla("El personal de I+D (investigadora) ya no puede dejar ficheros en /srv/idi/exportaciones: usa el bit sticky o limita al grupo idi, sin cerrar del todo.")
    print("sin directorios o+w sin sticky; tarea de root protegida; exportaciones operativas")
    return "Correcto: ningún directorio con escritura para todos sin sticky, y la tarea de root solo la puede cambiar root."


def path():
    for u in ("root", "becario"):
        p = subprocess.run(["su", "-", u, "-c", "printf %s \"$PATH\""], capture_output=True, text=True).stdout
        print(f"PATH de {u}: {p}")
        for d in p.split(":"):
            if d in ("", ".") or not d.startswith("/"):
                raise Falla(f"El PATH de {u} contiene una entrada relativa («{d or 'vacía'}»): se ejecutaría cualquier programa del directorio actual. Quítala de /etc/profile.d.")
            if not os.path.isdir(d):
                continue
            st = os.stat(d)
            if st.st_uid != 0 or st.st_mode & 0o022:
                raise Falla(f"{d} está en el PATH de {u} y no es solo de root (propietario root sin escritura para grupo ni otros): "
                            "quien pueda escribir ahí suplanta cualquier orden.")
    if como("investigadora", "touch /srv/herramientas/bin/ls"):
        raise Falla("investigadora todavía puede crear programas en /srv/herramientas/bin.")
    return "Correcto: el PATH no tiene entradas relativas y todos sus directorios solo los puede modificar root."


def compartido():
    d = "/srv/idi/compartido"
    if not os.path.isdir(d):
        raise Falla(f"No borres {d}: el equipo de I+D la necesita. Corrige sus permisos.")
    acl = subprocess.run(["getfacl", "-p", d], capture_output=True, text=True).stdout
    print(acl.strip())
    if re.search(r"^other::\S*[rwx]", acl, re.M):
        raise Falla("La carpeta sigue dando permisos a «otros» (other::): quítalos (setfacl -m o::--- o chmod o-rwx).")
    if re.search(r"^default:other::\S*[rwx]", acl, re.M):
        raise Falla("La ACL por defecto (default:other) seguirá dando permisos a otros en los ficheros NUEVOS: quítala (setfacl -d -m o::---).")
    if como("becario", f"ls {d}") or como("becario", f"cat {d}/resultados.csv"):
        raise Falla("becario, que no es de I+D, todavía puede ver la carpeta compartida o sus ficheros.")
    if not como("investigadora", f"cat {d}/resultados.csv >/dev/null && touch {d}/nuevo && rm {d}/nuevo"):
        raise Falla("La investigadora (grupo idi) ya no puede leer o escribir en la carpeta compartida: el grupo debe conservar el acceso.")
    return "Correcto: la carpeta compartida es solo del grupo idi (también para los ficheros nuevos); el resto no la ve."


REQ = {"/home": {"nodev", "nosuid"}, "/srv/idi": {"nodev", "nosuid", "noexec"}, "/tmp": {"nodev", "nosuid", "noexec"},
       "/var/tmp": {"nodev", "nosuid", "noexec"}}


def particiones():
    tabla = {}
    for n, l in enumerate(Path("/etc/fstab").read_text().splitlines(), 1):
        if not l.strip() or l.lstrip().startswith("#"):
            continue
        c = l.split()
        if len(c) != 6:
            raise Falla(f"La línea {n} de /etc/fstab no tiene 6 campos (dispositivo, punto de montaje, tipo, opciones, dump, pass). Un fstab roto impide arrancar.")
        tabla[c[1]] = set(c[3].split(","))
    if "/" not in tabla:
        raise Falla("Falta la partición raíz (/) en /etc/fstab.")
    if "noexec" in tabla["/"]:
        raise Falla("Has puesto noexec en la raíz (/): el sistema no podría ejecutar nada. Solo va en las particiones de datos y temporales.")
    for mp, need in REQ.items():
        if mp not in tabla:
            raise Falla(f"Falta {mp} en /etc/fstab.")
        falta = need - tabla[mp]
        if falta:
            raise Falla(f"A {mp} le falta{'n' if len(falta) > 1 else ''} {', '.join(sorted(falta))}.")
    cd = tabla.get("/media/cdrom0", set())
    if "auto" in cd or "noauto" not in cd:
        raise Falla("El lector de CD/DVD (/media/cdrom0) no debe montarse solo al arrancar: usa noauto (y, si se mantiene, que sea con nosuid, nodev y noexec).")
    print({k: sorted(v) for k, v in tabla.items()})
    return "Correcto: datos y temporales con nodev, nosuid y noexec, /home con nodev y nosuid, y el CD sin montaje automático."


def borrado():
    img = Path("/root/usb/usb-comercial.img")
    if not img.exists():
        raise Falla("La imagen del USB ya no existe: el USB se va a reutilizar. Hay que sobrescribir su contenido, no borrar el fichero de imagen.")
    orig = Path("/var/log/lab-brs08/usb.orig")
    if orig.exists() and orig.stat().st_ino != img.stat().st_ino:
        # Otro fichero: el original sigue en el disco con sus datos (rm + recrear a ceros no borra nada).
        if b"CONFIDENCIAL" in orig.read_bytes():
            raise Falla("La imagen es un fichero nuevo y el soporte original conserva los planos: el USB se sobrescribe en su sitio "
                        "(shred sobre la propia imagen). Borrar el fichero y recrearlo a ceros no destruye los datos originales.")
    if img.stat().st_size != 8 * 1024 * 1024:
        raise Falla("La imagen del USB ha cambiado de tamaño: sobrescríbela entera (shred), sin truncarla.")
    datos = img.read_bytes()
    if b"CONFIDENCIAL" in datos:
        raise Falla("Los planos siguen en la imagen del USB aunque el fichero se haya borrado: «rm» (o debugfs rm) solo libera los bloques. "
                    "Compruébalo con grep -a CONFIDENCIAL y sobrescribe el dispositivo con shred.")
    if datos[1080:1082] == b"\x53\xef":
        raise Falla("La imagen todavía contiene un sistema de ficheros ext4 con su estructura: el borrado seguro sobrescribe todo el soporte.")
    if not Path("/srv/idi/planos/propulsion-v3.txt").exists():
        raise Falla("Has borrado el original del servidor (/srv/idi/planos/propulsion-v3.txt): solo había que eliminar la copia del USB.")
    return "Correcto: el USB está sobrescrito por completo (sin rastro de los planos ni del sistema de ficheros) y el original sigue en el servidor."


ACT = {"suid": suid, "escritura": escritura, "path": path, "compartido": compartido, "particiones": particiones, "borrado": borrado}

if __name__ == "__main__":
    try:
        print(ACT[sys.argv[1]]())
    except Falla as f:
        print(f)
        sys.exit(1)
