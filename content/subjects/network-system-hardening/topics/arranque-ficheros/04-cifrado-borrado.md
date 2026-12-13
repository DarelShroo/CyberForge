## Cifrado en reposo, borrado seguro y almacenamiento

**Caso de los comerciales de Ricardo.** Viajan por Europa con el portátil y
el riesgo de robo es alto. El equipo cuesta dinero, pero **la información
vale más**: que se lleven «una caja fuerte, pero sin la llave».

### Dónde debe estar la información

- Lo ideal: en los **servicios corporativos** (servidores de ficheros,
  bases de datos), que tienen bastionado propio, una capa adicional de
  protección y **copias de seguridad** dentro del plan de recuperación (por
  ejemplo, frente a *ransomware*). Es **más seguro** que el disco de cada
  usuario o los USB.
- **VDI** (escritorio virtual): la máquina se despliega cuando el usuario la
  pide y se borra al terminar. La información **no se queda** en el
  dispositivo, así que robarlo no da acceso a ella. Es el acceso remoto más
  seguro de los que plantea la unidad; Telnet o RDP expuestos no lo son.

### Cifrado en reposo

Cuando la información tiene que estar en el equipo, se **cifra** a todos los
niveles: disco o sistema de ficheros, extraíbles (USB, tarjetas, CD/DVD) y
también la nube.

| Herramienta | Uso |
|:--|:--|
| **BitLocker** (Windows) | Cifrado del volumen completo, con TPM + PIN; clave de recuperación custodiada (en el directorio) |
| **BitLocker To Go** | Extraíbles |
| **LUKS/dm-crypt** (Linux) | Cifrado de particiones o discos (`cryptsetup luksFormat`) |
| **gpg** | Cifrado de **ficheros**: simétrico (contraseña) o asimétrico (clave pública del destinatario) |
| FileVault (macOS), VeraCrypt (multiplataforma) | Disco completo / contenedores |

```
gpg -c --cipher-algo AES256 planos.pdf          # simétrico → planos.pdf.gpg
gpg -e -r laura@acme.example planos.pdf          # asimétrico, para Laura
gpg -d planos.pdf.gpg > planos.pdf               # descifrar
cryptsetup luksFormat /dev/sdb1 && cryptsetup open /dev/sdb1 datos
```

El cifrado solo protege **con el equipo apagado** (o el volumen cerrado) y
con una contraseña **robusta**: con la sesión abierta, los datos están
accesibles.

### Borrado seguro

Forma parte del **ciclo de vida** de la información: al eliminarla o
reutilizar un soporte, no debe poder **recuperarse con técnicas forenses**.

- `rm` (o vaciar la papelera, o formatear rápido) solo **libera** los
  bloques: los datos siguen ahí hasta que se sobrescriben.
- **Sobrescritura**: `shred` sobrescribe un fichero o un dispositivo entero.
  Herramientas de **INCIBE** y del **CCN** (OLVIDO, del CCN-CERT,
  para Windows), `nwipe`/DBAN para discos completos.
- En **SSD** y memorias *flash*, sobrescribir un fichero no es fiable (la
  controladora reasigna celdas): se usa el **borrado seguro del fabricante**
  (ATA *Secure Erase*, NVMe *Sanitize*) o, mejor, **cifrar desde el
  principio** y destruir la clave (*crypto-erase*).
- Se aplica a **todos** los dispositivos: ordenadores, servidores, discos,
  USB, móviles… y, al final de su vida, **destrucción física** si la
  información lo exige.

```
shred -v -n 1 -z /dev/sdb          # una pasada aleatoria y una final con ceros
shred -u -n 3 informe.pdf          # sobrescribir y borrar el fichero
```

El borrado seguro **es** una medida de configuración segura del sistema.

### Errores frecuentes

- Confiar en que el portátil «tiene contraseña de Windows»: sin cifrado, el
  disco se lee desde otro equipo.
- Borrar con `rm` antes de reutilizar o desechar un soporte.
- Guardar la clave de recuperación de BitLocker junto al equipo.

> **Resumen.** La información, en servidores o VDI. Si tiene que estar en
> el dispositivo, cifrada (BitLocker, LUKS, gpg). Al desecharla, borrado
> seguro por sobrescritura o *crypto-erase*.
