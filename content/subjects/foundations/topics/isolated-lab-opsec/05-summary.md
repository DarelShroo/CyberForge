## Resumen, errores frecuentes y glosario

### Resumen

- **OPSEC** del laboratorio: que el peligro de las dianas no salga hacia el
  anfitrión, la LAN o Internet.
- Canales de escape: modo puente, enrutamiento accidental, sniffing en capa
  2, carpetas compartidas, portapapeles, arrastrar y soltar, USB,
  dispositivos gráficos y escape de VM.
- **Cinco controles**: (1) diana nunca en puente; (2) reenvío IP e ICS
  desactivados en el anfitrión; (3) promiscuo solo donde haga falta; (4)
  sin arrastrar y soltar y con carpetas restringidas; (5) Golden Snapshots
  antes de las pruebas.
- Cada control se **verifica**, cada vez, antes de encender la diana; y el
  confinamiento se comprueba también **desde dentro** de la diana.
- NAT + solo-anfitrión no basta frente a **malware activo**: red interna,
  sin salida, anfitrión dedicado y restauración obligatoria.

### Errores frecuentes

| Error | Corrección |
|:--|:--|
| Diana en modo puente «para que la vea Kali» | Solo-anfitrión: Kali la ve igual |
| Dar a la diana un adaptador NAT para actualizarla | La diana no sale nunca |
| Comprobar `ip_forward` solo al montar el laboratorio | Docker y otros programas lo cambian: comprobar cada vez |
| Promiscuo «Permitir todo» en todos los adaptadores | Solo en el adaptador 2 de Kali |
| Carpeta compartida con escritura en la diana | Ninguna en la diana; de solo lectura en Kali |
| Tomar la Golden Snapshot después de la primera prueba | Antes, con la red verificada |
| Afirmar que la diana está aislada sin probarlo desde ella | `ip route` y un `ping` que debe fallar, desde la diana |
| Analizar malware activo en solo-anfitrión | Red interna y sin salida |

### Glosario

Las definiciones están en la [biblioteca de conceptos](#/biblioteca):

[Escape de máquina virtual](#/biblioteca/conceptos/escape-vm) · [Golden Snapshot](#/biblioteca/conceptos/golden-snapshot) · [Modo promiscuo](#/biblioteca/conceptos/modo-promiscuo) · [Modos de red de VirtualBox](#/biblioteca/conceptos/modos-red-virtualbox) · [OPSEC](#/biblioteca/conceptos/opsec) · [Red solo-anfitrión](#/biblioteca/conceptos/red-solo-anfitrion) · [Reenvío IP](#/biblioteca/conceptos/reenvio-ip) · [Sandbox](#/biblioteca/conceptos/sandbox)

### Relación con otros temas

- [Virtualización](#/asignaturas/foundations/temas/virtualization):
  instantáneas y escapes.
- [Redes informáticas](#/asignaturas/foundations/temas/computer-networks):
  modos de red y arquitectura dual-homed.
- [Marco legal](#/asignaturas/foundations/temas/roles-legal-framework): un
  laboratorio mal aislado puede acabar afectando a terceros.
