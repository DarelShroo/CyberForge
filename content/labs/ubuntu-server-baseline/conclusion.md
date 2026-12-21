Un servidor recién importado no es tuyo hasta que sabes quién puede entrar,
por dónde y con qué configuración, y has dejado una fotografía con la que
comparar mañana.

### Solución comentada

1. **Cuenta nominal.**

   ```bash
   useradd -m -s /bin/bash operador
   passwd operador
   usermod -aG sudo operador
   id operador        # ... 27(sudo)
   ```

   `admin01` es una cuenta compartida: lo que haga no se puede atribuir a
   nadie. Con una cuenta por persona y `sudo`, cada orden de administración
   queda registrada con su autor (**trazabilidad** y **no repudio**).

2. **SSH sin root.** `sshd -T` seguía diciendo `permitrootlogin yes` aunque
   edites `sshd_config`, porque `Include /etc/ssh/sshd_config.d/*.conf` está
   al principio y **sshd se queda con el primer valor** de cada opción:

   ```bash
   grep -rn PermitRootLogin /etc/ssh/
   sed -i 's/^PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config.d/50-instalacion.conf
   sshd -t && kill -HUP "$(cat /run/sshd.pid)"
   sshd -T | grep permitrootlogin              # permitrootlogin no
   ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub > /root/memoria/huella-ssh.txt
   ```

   La huella es la que debes comparar en la primera conexión desde Windows.
   Si no coincide, alguien puede estar en medio (o la VM no es la que
   crees). El siguiente paso razonable es pasar a autenticación por clave
   pública y `PasswordAuthentication no`.

3. **Registro de autenticación.**

   ```bash
   grep 'Failed password' /var/log/auth.log | grep -oE 'from [0-9.]+' | sort | uniq -c
   #   6 from 203.0.113.45
   #   2 from 192.168.20.15
   grep Accepted /var/log/auth.log
   ```

   ```
   IP_ATAQUE=203.0.113.45
   INTENTOS_ATAQUE=6
   ACCESO=operador@192.168.20.15
   ```

   `203.0.113.45` prueba `admin`, `test`, `oracle`, `ubuntu`, `pi` y `guest`,
   nombres de diccionario: es un barrido automático. Los dos fallos de
   `operador` seguidos de un acceso aceptado desde la misma IP de la red
   interna son lo que esperas de una persona que se equivoca al teclear.
   Ese mismo patrón, desde una IP desconocida, sería una alerta.

4. **Línea base.** Un script válido:

   ```bash
   #!/usr/bin/env bash
   {
     echo "== $(hostname) $(date -Is)"
     df -hT /
     df -i /
     lsblk -f
     free -h
     echo "ulimit -n: $(ulimit -n)"
     grep -vE 'nologin|false$' /etc/passwd
     ss -tulpn
   } > /root/informe_inicial.txt
   ```

   ```bash
   chmod +x /root/auditoria_inicial.sh && /root/auditoria_inicial.sh
   cd /root && sha256sum informe_inicial.txt /etc/passwd /etc/ssh/sshd_config > informe_inicial.sha256
   sha256sum -c informe_inicial.sha256
   ```

   Si mañana alguien añade una cuenta o reactiva el acceso de root,
   `sha256sum -c` lo detecta. Fíjate en dos lecturas del informe:
   - **Inodos frente a espacio**: un disco puede quedarse sin inodos (no se
     pueden crear ficheros) con gigas libres si hay millones de ficheros
     pequeños.
   - **`free` frente a `available`**: Linux usa la RAM libre como caché;
     la cifra que indica cuánta memoria pueden usar los programas es
     `available`.

### Para llevar a tu VM

- La huella SHA-256 solo prueba que algo **no ha cambiado**; para que sea
  una evidencia, guárdala fuera del servidor (en la memoria o en otro
  equipo), porque quien controla el servidor puede recalcularla.
- La instantánea `Linea_Base` es tu punto de vuelta atrás, no una copia de
  seguridad: vive en el mismo disco que la VM.
