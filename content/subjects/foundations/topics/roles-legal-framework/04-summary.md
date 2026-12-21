## Resumen, errores habituales y glosario

### Resumen

- **Red Team** ataca con autorización; **Blue Team** defiende; el **SOC**
  vigila de forma continua; **Purple Team** une ataque y defensa; **GRC**
  gobierna riesgo y cumplimiento; la **auditoría** verifica; el **Yellow
  Team** construye sistemas seguros (clasificación de colores no oficial).
- **Código Penal**: art. **197 bis** (acceso no autorizado) y art. **264**
  (daños informáticos; la interrupción grave de un sistema, en el 264 bis).
- Toda prueba exige **autorización expresa y por escrito** con unas **RoE**:
  alcance exacto, ventana temporal, técnicas permitidas y prohibidas y
  contacto de emergencia.
- **INCIBE-CERT** (ciudadanos y empresas), **CCN-CERT** (sector público),
  **AEPD** (protección de datos), **RGPD**, **ENS**. Brechas de datos
  personales: notificación a la AEPD en **72 horas** cuando haya riesgo.
- **ISO/IEC 27001**: SGSI voluntario y certificable, 93 controles en el
  anexo A (2022). **Reglamento de IA** (UE) 2024/1689: sistemas clasificados
  por riesgo. **NIS2**: alerta temprana en 24 h para entidades esenciales e
  importantes.
- Durante una prueba se lleva un **registro de actividad** que enlaza cada
  hallazgo con su evidencia.

### Errores habituales

| Error | Corrección |
|:--|:--|
| «Solo estaba comprobando si era vulnerable» | Sin autorización es acceso no autorizado, sea cual sea la intención |
| Autorización verbal del jefe de un departamento | Debe ser **por escrito** y de quien tiene autoridad sobre el sistema |
| Probar un servidor «cercano» al alcance | Lo que no está en el alcance no está autorizado |
| Avisar a la AEPD «cuando se termine de investigar» | El plazo es de 72 horas desde que se tiene constancia; se puede ampliar la información después |
| Escanear una web alojada en un hosting compartido porque el cliente lo autoriza | El servidor es del proveedor: hace falta también su permiso |
| Copiar los datos personales encontrados «como prueba» | Se demuestra el acceso sin extraer los datos |
| Pensar que ISO 27001 es obligatoria como el ENS | ISO 27001 es voluntaria; el ENS obliga al sector público y a sus proveedores |

### Glosario

Las definiciones de los términos del tema están en la [biblioteca de conceptos](#/biblioteca), la fuente única de la terminología del curso. Cada ficha incluye la explicación práctica, los conceptos relacionados y los temas donde se estudia:

[Brecha de datos personales](#/biblioteca/conceptos/brecha-datos-personales) · [Directiva NIS2](#/biblioteca/conceptos/directiva-nis2) · [GRC](#/biblioteca/conceptos/grc) · [MTTD y MTTR](#/biblioteca/conceptos/mttd-mttr) · [Purple Team](#/biblioteca/conceptos/purple-team) · [Registro de actividad](#/biblioteca/conceptos/registro-actividad-auditoria) · [Reglamento de IA](#/biblioteca/conceptos/reglamento-ia) · [RoE](#/biblioteca/conceptos/roe) · [SGSI (ISO 27001)](#/biblioteca/conceptos/sgsi) · [SOC](#/biblioteca/conceptos/soc) · [Yellow Team](#/biblioteca/conceptos/yellow-team)

### Relación con otros temas

- El SOC y sus herramientas: [glosario SOC](#/asignaturas/foundations/temas/attack-lifecycle-incident-response).
- Cómo se clasifican y priorizan las vulnerabilidades que encuentra un Red
  Team: [gestión de vulnerabilidades](#/asignaturas/foundations/temas/vulnerability-management).
