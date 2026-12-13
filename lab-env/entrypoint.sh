#!/bin/sh
# Arranque de la máquina de laboratorio (una microVM Kata por alumno).
# Estos tres ficheros los escribía Docker; ahora se crean aquí. Los reinicios de
# laboratorio (_common/base.sh) no los tocan.
hostname > /etc/hostname
cat > /etc/hosts <<EOF
127.0.0.1	localhost
$(hostname -I | cut -d' ' -f1)	$(hostname)
EOF
# El DNS interno lo sirve el agente: solo conoce el nombre «web» (la plataforma).
# Está en la interfaz local a propósito: quien bloquea «lo» se queda sin nombres.
echo 'nameserver 127.0.0.11' > /etc/resolv.conf
# Ruleset de arranque, vacío: los reinicios y la red de seguridad del agente
# vuelven a ESTE estado.
mkdir -p /run/cyberforge
nft list ruleset > /run/cyberforge/baseline.nft 2>/dev/null || : > /run/cyberforge/baseline.nft
exec python3 /opt/cyberforge/agent.py
