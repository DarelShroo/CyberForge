Has hecho una auditoría completa, de la propuesta al informe:

- **Clasificación.** Cada auditoría lleva **un** tipo de cada bloque.
  - Si la propuesta permite explotar para medir el impacto real, es un
    **test de intrusión**. Si solo pide confirmar a mano sin comprometer,
    son **pruebas manuales**.
  - Probar desde la red de oficinas es una auditoría **interna**: supone un
    empleado descontento o un equipo comprometido.
  - Diagrama y tecnologías sin código es **caja gris**. Solo el rango, sin
    ningún conocimiento previo, es **caja negra**.
- **Alcance.** Rango, exclusiones, pruebas prohibidas (denegación de
  servicio) y contacto para incidencias graves se fijan **antes** de
  escanear. `--exclude` y un rango ajustado evitan tocar el ERP. Un paquete
  fuera de alcance es un incumplimiento de lo firmado, aunque no rompa nada.
- **Todos los puertos.** La consola Webmin no estaba en su puerto 10000,
  sino en uno alto que nmap no mira por defecto. Sin `-p-`, el inventario
  se queda corto.
- **La versión no basta.** Un escáner que solo compara versiones marcaría
  todos los OpenSSH 9.2p1 con **regreSSHion** (CVE-2024-6387). El paquete
  `9.2p1-2+deb12u3` de Debian ya lleva el parche (backport): es un **falso
  positivo**, el defecto típico de las auditorías automáticas. Tampoco
  aplica el aviso de nginx: 1.22.1 queda fuera del rango afectado.
- **CVSS 3.1.** Puerta trasera, ejecución de órdenes como root o
  escritura arbitraria por red, sin cuenta ni víctima:
  `AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H`, **9,8, crítica**. El ámbito no
  cambia: root en el mismo servidor sigue dentro de su ámbito de seguridad.
  La temporal baja según el exploit y el parche:
  - con `E:H/RL:O/RC:C`, 9,8 × 1 × 0,95 × 1 = 9,31, que se redondea hacia
    arriba a **9,4**;
  - con `E:F`, **9,1**.

  La enumeración de usuarios de OpenSSH 7.2p2 necesita muchas peticiones y
  una red estable (`AC:H`) y solo revela nombres (`C:L` o `C:H`, según cómo
  se valore). Queda en **baja o media**: no todo hallazgo es urgente.
- **Informe.** El resumen ejecutivo sirve a la dirección para decidir. Las
  fichas técnicas sirven a sistemas para reproducir y corregir: vector,
  valoración, riesgo, evidencia y una recomendación con la versión
  concreta, no un genérico «actualizar».
