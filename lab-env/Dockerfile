# Isolated Linux environment for CyberForge labs.
# Each lab ships its own runtime/setup.sh (mounted read-only at /labs) that
# turns this generic Debian base into the lab's initial, reproducible state.
# Shared helpers for every lab live in /labs/_common (see base.sh).
FROM debian:bookworm-slim

# Herramientas de las prácticas, agrupadas por asignatura. Todas proceden de
# los repositorios oficiales de Debian 12 y funcionan sin Internet.
#   base / bastionado:  ssh, sudo, PAM pwquality/oath (TOTP), nftables/iptables, ACL, AIDE,
#                       lynis, rsync, gpg, FreeRADIUS
#   producción segura:  nginx, openssl, sqlite3, curl; bandit (análisis estático de Python,
#                       laboratorio aceleracoin-secure-release)
#   forense:            sleuthkit, e2fsprogs, file, xxd, binutils (strings), exiftool, tcpdump,
#                       binwalk y squashfs-tools (análisis de firmware IoT, AFI04),
#                       unzip y libarchive-zip-perl (metadatos de OOXML con exiftool, IC02)
#   incidentes:         jq, tcpdump, nftables, yara; suricata (ver la capa siguiente)
#   hacking ético:      nmap y ncat (descubrimiento y escaneo de servicios, HE01), solo
#                       contra las direcciones de la propia máquina
#   fundamentos:        ping y dig/host/nslookup (diagnóstico de red y resolución local
#                       de nombres, prácticas 4 y 5), solo dentro de la red del laboratorio
#   terminal:           nano y vim (editores), bash-completion; se usan desde la
#                       terminal interactiva (PTY) de la plataforma
RUN apt-get update \
    && apt-get upgrade -y \
    && apt-get install -y --no-install-recommends \
        openssh-server openssh-client python3 procps iproute2 passwd less grep sed gawk \
        coreutils findutils util-linux bsdextrautils \
        sudo libpam-pwquality libpwquality-tools libpam-oath oathtool nftables iptables acl aide lynis rsync gnupg \
        freeradius freeradius-utils \
        nginx-light openssl sqlite3 curl ca-certificates \
        sleuthkit e2fsprogs file xxd binutils libimage-exiftool-perl tcpdump binwalk squashfs-tools unzip libarchive-zip-perl \
        jq yara git python3-yaml nmap ncat iputils-ping dnsutils bandit \
        nano vim bash-completion tini \
    && rm -rf /var/lib/apt/lists/* \
    && ssh-keygen -A \
    && rm -f /etc/nginx/sites-enabled/default \
    && printf '%s\n' 'syntax on' 'set background=dark' 'set mouse=' 'set ruler' > /etc/vim/vimrc.local \
    && update-alternatives --set editor /bin/nano

# Suricata (IDS/IPS con la sintaxis de reglas de Snort) para el IC06: Snort no
# está en Debian 12 y Suricata solo está en bookworm-backports, repositorio
# oficial de Debian. Se instala solo ese paquete desde backports; el resto de
# la imagen sigue en bookworm. Se usa sin red, sobre capturas (suricata -r).
RUN echo 'deb http://deb.debian.org/debian bookworm-backports main' > /etc/apt/sources.list.d/backports.list \
    && apt-get update \
    && apt-get install -y --no-install-recommends -t bookworm-backports suricata \
    && rm -rf /var/lib/apt/lists/*

# Pristine account databases, restored by each lab's setup.sh on reset.
# /opt/cyberforge/baseline/etc is a full copy of /etc: _common/base.sh restores
# it so that no lab inherits configuration changes made in another one.
RUN mkdir -p /opt/cyberforge/baseline \
    && cp -p /etc/passwd /etc/shadow /etc/group /etc/gshadow /opt/cyberforge/baseline/ \
    && cp -a /etc /opt/cyberforge/baseline/etc \
    && cp -a /root /opt/cyberforge/baseline/root

COPY agent.py /opt/cyberforge/agent.py
COPY entrypoint.sh /opt/cyberforge/entrypoint.sh

WORKDIR /root
EXPOSE 7070

# tini como PID 1: recoge los procesos huérfanos del escenario y del alumno.
ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["/opt/cyberforge/entrypoint.sh"]
