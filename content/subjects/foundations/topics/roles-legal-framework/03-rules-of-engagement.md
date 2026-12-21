## Reglas de compromiso (Rules of Engagement)

Ninguna prueba ofensiva empieza sin un documento que diga **qué**, **cuándo**,
**cómo** y **a quién llamar**. Ese documento protege a las dos partes: a la
organización, de daños inesperados, y al profesional, de cometer un delito
del artículo 197 bis o 264 del Código Penal.

### Qué son y qué deben recoger

Las **RoE** (*Rules of Engagement*, reglas de compromiso) son el documento
firmado por quien tiene autoridad sobre los sistemas que fija las condiciones
de la prueba. Debe recoger, como mínimo:

| Elemento | Qué fija | Ejemplo |
|:--|:--|:--|
| **1. Alcance exacto** | Qué sistemas, direcciones y aplicaciones entran y cuáles **no** | `tienda.empresa.es` y `203.0.113.10-20`; **excluido** el ERP y la web corporativa (alojada por un tercero) |
| **2. Ventana temporal** | Fechas y horas en que se puede actuar | Del 3 al 7 de marzo, de 22:00 a 06:00 |
| **3. Técnicas permitidas y prohibidas** | Qué se puede hacer | Permitido: escaneo de puertos, pruebas web. **Prohibido**: denegación de servicio, ingeniería social al personal, borrar o modificar datos reales |
| **4. Contacto de emergencia** | A quién avisar y cómo si algo sale mal o se encuentra algo grave | Responsable de sistemas, teléfono 24 h, y palabra clave para detener la prueba |

Una prueba fuera del alcance o de la ventana deja de estar autorizada. Si el
sistema es de un tercero (un proveedor de alojamiento), también hace falta su
permiso.

### Ejemplo de autorización

:::ampliacion Plantilla orientativa
Formato didáctico. En un trabajo real lo redacta o revisa el departamento
jurídico de las dos partes. Los nombres, dominios y direcciones son
ficticios (las IP son del rango de documentación 203.0.113.0/24).
:::

```text
AUTORIZACIÓN DE PRUEBAS DE SEGURIDAD — Ref. PT-2027-004

Titular de los sistemas: Comercial Ejemplo, S.L. (CIF B00000000)
Firmante con autoridad: Directora General, en nombre de la empresa
Equipo autorizado: Auditora Segura, S.L. — auditores: A. García, L. Pérez
Origen del tráfico de las pruebas: 198.51.100.25 (IP fija del equipo auditor)

1. ALCANCE INCLUIDO
   - tienda.ejemplo.es y api.ejemplo.es
   - Rango 203.0.113.10 – 203.0.113.20
2. EXCLUSIONES
   - 203.0.113.15 (ERP en producción: solo descubrimiento, sin pruebas activas)
   - www.ejemplo.es (alojada por un tercero, sin su autorización)
   - Cualquier sistema de clientes o proveedores
3. VENTANA TEMPORAL
   - Del 3 al 7 de marzo de 2027, de 22:00 a 06:00 (hora peninsular)
4. TÉCNICAS
   - Permitidas: descubrimiento y escaneo de puertos, análisis de
     vulnerabilidades, pruebas manuales de aplicaciones web.
   - Prohibidas: denegación de servicio, ingeniería social al personal,
     modificar o borrar datos reales, instalar persistencia.
   - Datos personales encontrados: no se copian; se anota su existencia.
5. CONTACTO DE EMERGENCIA
   - Responsable de sistemas: teléfono 24 h 600 000 000
   - Palabra clave para detener la prueba: «PARADA-ROJA»
6. ENTREGABLES Y CONFIDENCIALIDAD
   - Informe en 10 días; resultados cifrados y borrado seguro a los 90 días.

Firmado: _____________________ (titular)   _____________________ (auditor)
```

### Alcance y exclusiones: errores típicos

| Situación | ¿Autorizado? | Por qué |
|:--|:--|:--|
| El dominio `www.ejemplo.es` está en un hosting compartido | **No**, sin permiso del proveedor | El servidor no es del cliente; se atacaría a otros clientes del hosting |
| Durante la prueba aparece `vpn.ejemplo.es` (203.0.113.30), no listado | **No** | Fuera del rango: se anota como hallazgo y se pide ampliar el alcance por escrito |
| El cliente dice por teléfono «prueba también el correo» | **No**, hasta que llegue por escrito | La autorización debe ser expresa **y** documentada |
| El escaneo se alarga hasta las 06:30 | **No** desde las 06:00 | Fuera de la ventana deja de estar autorizado: se para y se reanuda en la siguiente |
| Se obtiene acceso a una base de datos con DNI de clientes | Sí la prueba, **no** copiar los datos | Se demuestra el acceso (captura con datos ocultos) y se avisa al contacto si es grave |

### Documentar la auditoría

Durante la prueba se lleva un **registro de actividad** que permite
demostrar qué se hizo, cuándo y desde dónde. Si el SOC del cliente detecta
algo, el registro distingue la prueba de un ataque real:

```text
2027-03-03 22:04  198.51.100.25  nmap -sS -p- 203.0.113.10-20   descubrimiento
2027-03-03 22:41  198.51.100.25  nmap -sV -p 22,80,443 203.0.113.12   versiones
2027-03-04 00:15  198.51.100.25  Burp Suite → api.ejemplo.es/v1/pedidos   prueba de autorización (IDOR)
2027-03-04 00:52  —              HALLAZGO H-02: acceso a pedidos ajenos. Aviso al contacto 24 h.
```

```bash
# Grabar una sesión de terminal con sus tiempos ('exit' para terminar)
mkdir -p ~/auditoria/PT-2027-004
f=~/auditoria/PT-2027-004/sesion-$(date +%F_%H%M)
script -q -T "$f.timing" "$f.log"
scriptreplay -T "$f.timing" "$f.log"     # reproducirla después
```

El informe final enlaza cada hallazgo con su evidencia y su línea del
registro, igual que el
[dictamen técnico](#/asignaturas/foundations/temas/risk-resilience) del bloque 1.

:::laboratorio
En los laboratorios de CyberForge el alcance está fijado por el propio
entorno: solo la máquina del laboratorio y su red aislada. Practicarás el
descubrimiento de equipos dentro de ese alcance en el laboratorio
[Kali y DC-1 en red aislada](#/laboratorios/isolated-lab-kali-dc1).
:::
