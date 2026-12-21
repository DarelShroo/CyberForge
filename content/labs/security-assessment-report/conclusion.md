Un dictamen técnico convierte evidencias en decisiones: qué falla, qué
riesgo supone y qué hacer primero.

### Solución comentada

1. **Hallazgos.** RDP (`3389/tcp`) y FTP (`21/tcp`) están publicados en
   Internet hacia el servidor de ficheros. RDP expuesto es una de las vías
   de entrada más usadas por el ransomware (fuerza bruta y credenciales
   robadas); FTP envía usuario, contraseña y ficheros sin cifrar. El
   teletrabajo debe ir por **VPN con MFA** y la subida de ficheros, por el
   portal HTTPS, que sí debe seguir publicado.
2. **RPO y RTO.** Con una sola copia diaria, en el peor caso se pierden
   **24 h** de trabajo: no se cumple el objetivo de 4 h. El ensayo de 2025
   midió un RTO de **6 h**, dentro de las 8 h, aunque es un dato antiguo y de
   un único ensayo.
3. **3-2-1-1-0.** Hay 3 copias (servidor, NAS y USB) en 2 soportes, pero
   **ninguna fuera** de la oficina, **ninguna desconectada o inmutable** (el
   USB siempre conectado y el NAS escribible desde todos los portátiles) y
   **ninguna restauración verificada**.
4. **Dictamen.** Un ejemplo que cumple la estructura:

---

## Dictamen técnico de seguridad: Asesoría Lumen
### Activos
Los activos críticos son srv-fich (expedientes y nóminas de unas 300 pymes), el portal de clientes, el NAS y el disco USB de copias, el router y los 12 portátiles. La información es confidencial y económica, con datos personales sujetos al RGPD.
### Amenazas
Ransomware que entra por servicios expuestos, robo de credenciales por phishing sobre un correo sin doble factor, fallo del hardware del armario y error humano o abuso de privilegios internos.
### Vulnerabilidades
RDP (3389) y FTP (21) publicados en Internet hacia srv-fich; cuenta compartida asesoria con privilegios de administrador; correo sin MFA; el becario accede a todas las nóminas; copias en el mismo armario, NAS escribible desde todos los portátiles y disco USB siempre conectado; restauraciones nunca verificadas.
### Análisis CIA
Confidencialidad: alto riesgo por accesos excesivos y credenciales sin MFA. Integridad: sin trazabilidad por la cuenta compartida. Disponibilidad: un ransomware cifraría servidor y copias a la vez.
### Medidas
Preventivas: cerrar 3389 y 21, teletrabajo por VPN con MFA, cuentas nominales con mínimo privilegio y MFA en el correo. Detectivas: registro centralizado de accesos y alertas de inicios de sesión fallidos. Correctivas: plan de recuperación probado y procedimiento de respuesta a incidentes.
### Arquitectura
Segmentar en VLAN de usuarios, servidores y copias; publicar solo el portal HTTPS en una DMZ; administrar desde un puesto dedicado.
### Resiliencia
El RPO actual es de 24 horas frente a 4 de objetivo: se necesitan copias cada 4 horas o instantáneas. El RTO medido es de 6 horas, dentro de las 8 de objetivo, pero hay que volver a medirlo. Para cumplir la regla 3-2-1-1-0 falta una copia fuera de la oficina, una copia desconectada o inmutable y verificar restauraciones con cero errores.
### Conclusiones
El riesgo es alto. Las prioridades son cerrar RDP y FTP, activar MFA, aislar las copias y probar una restauración completa este mes.

---

### Respuestas a las preguntas de comprobación

1. Una copia que un ransomware puede alcanzar no protege frente al
   ransomware.
2. El RPO depende de la frecuencia de la copia; el RTO, de lo que se tarda en
   restaurar y volver a funcionar.
3. Cada medida del dictamen debe poder rastrearse hasta un hallazgo.

### Para profundizar

- [Informe técnico de seguridad](#/asignaturas/foundations/temas/risk-resilience).
