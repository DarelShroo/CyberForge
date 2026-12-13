## Actualizaciones y parches automáticos

**Caso práctico: EternalBlue (MS17-010).** Una vulnerabilidad del servicio
de compartición de ficheros de Windows (SMBv1) que daba **control remoto
total**. Microsoft publicó el parche en marzo de 2017; dos meses después,
**WannaCry** se propagó por miles de organizaciones que no lo habían
aplicado, y todavía hoy hay sistemas sin él. Existen módulos públicos para
explotarla (Metasploit, el *script* NSE `smb-vuln-ms17-010` de nmap).

### Por qué parchear es un pilar

- El software cambia constantemente: nuevas funciones y **corrección de
  fallos**, muchos de seguridad, descubiertos por desarrolladores, analistas
  e investigadores (*bug bounty*).
- Los sistemas están **interconectados**: un fallo en un componente puede
  dañar todo el sistema. *La seguridad de un sistema es la de su punto más
  débil.*
- Que el fabricante publique el parche no basta: los **administradores**
  tienen que aplicarlo.
- Mientras llega el parche (o ante fallos aún desconocidos, de **día
  cero**) hacen falta **otras capas** de protección.

Microsoft agrupa sus actualizaciones en el ***Patch Tuesday*** mensual,
salvo las críticas que publica fuera de ciclo.

> **Corrección.** El material dice «primer martes de cada mes». El *Patch
> Tuesday* de Microsoft es el **segundo martes** de cada mes.

### Software libre y software con licencia

- Con **licencia**: un equipo de soporte del fabricante desarrolla la
  solución y la distribuye a los clientes con licencia.
- **Libre**: depende de la **comunidad**; cuanto más amplia, más rápido se
  corrige. Cuando un módulo libre se usa en todas partes (también dentro de
  software comercial), un fallo tiene un impacto enorme: **Log4Shell**
  (log4j, diciembre de 2021).

### Arquitecturas de actualización

| Arquitectura | Cómo funciona | Cuándo |
|:--|:--|:--|
| **Distribuida** | Cada equipo descarga e instala sus parches directamente del proveedor | Organizaciones pequeñas o domésticas, sin equipo TIC |
| **Centralizada** | Un **servidor interno** (WSUS, Configuration Manager, un repositorio espejo de Linux) descarga los parches y los **distribuye** tras aprobarlos | Empresas: se prueban y priorizan, se reduce el tráfico y se planifican las paradas de servidores críticos (AD, ficheros, bases de datos) |

En Linux, `unattended-upgrades` (Debian/Ubuntu) o `dnf-automatic` (RHEL)
aplican automáticamente las actualizaciones de seguridad.

### Escáneres de vulnerabilidades

Complementan las actualizaciones encontrando lo que **no** se ha podido
parchear. Los más conocidos: **Nessus** y **OpenVAS** (hoy Greenbone
Community Edition; disponible en Kali).

- Los escaneos se hacen **con credenciales**: sin ellas, muchas
  vulnerabilidades (versiones de paquetes, configuraciones locales) no se ven.
- Ventajas: fáciles de **programar y repetir**, indican el **nivel de
  parcheo**, generan **informes** y se cruzan con el **inventario**.
- Inconvenientes: **ruido** en la red y consumo de recursos; deben cubrir el
  máximo de elementos; las licencias completas son caras y las alternativas
  libres tienen menos inteligencia de amenazas.
- Se priorizan las vulnerabilidades **críticas y altas**, no las medias y
  bajas.
