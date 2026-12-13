**Recambios del Norte** (empresa ficticia) ha aceptado una propuesta de
auditoría de su red de servidores. Eres el auditor y te conectas a la red
de oficinas: el equipo de este laboratorio.

Recorrerás las fases de la unidad:

1. **Pre-engagement.** Lee la propuesta y clasifica la auditoría por
   enfoque, origen e información. Anota el alcance, lo excluido, lo
   prohibido y el contacto.
2. **Reconocimiento activo.** Descubre qué servidores responden en el rango
   autorizado.
3. **Escaneo.** Inventaria servicios y versiones de cada servidor.
4. **Verificación y valoración.** Compara cada versión con el catálogo de
   avisos y valora con **CVSS 3.1** lo que de verdad sea vulnerable.
5. **Reporting.** Redacta el informe ejecutivo y las fichas técnicas.

> **El alcance es lo primero.** La propuesta excluye el ERP de producción.
> Un contador de nftables registra cualquier paquete que le envíes a él o a
> algo fuera del rango. Si lo superas, las actividades de alcance lo
> detectarán, como lo detectaría el SOC del cliente.

Tienes:
- la propuesta, `/root/auditoria/propuesta.txt` (y `diagrama.txt` si el
  encargo es de caja gris);
- un catálogo de avisos de seguridad sin Internet,
  `/root/auditoria/catalogo-vulnerabilidades.json`, con CVE reales;
- nmap, ncat, curl, jq y python3.

Los servidores son **emuladores**: responden con el saludo de cada versión,
pero no ejecutan el software real ni sus fallos. Aquí no se explota nada:
la explotación llega en las unidades 3 a 5. En cada reinicio cambian las
direcciones, algunas versiones y el tipo de encargo.
