## Principios generales de ciberseguridad

### Cibernética y ciberseguridad

La **cibernética** es la ciencia que estudia los **flujos de información** de
un sistema y cómo este los usa para autocontrolarse. Hoy se aplica sobre todo
a la teoría de sistemas y a los sistemas informáticos.

La **ciberseguridad** aplica a la cibernética las estrategias, tácticas y
operativas de la seguridad clásica. Hereda sus dos pilares: la
**prevención** y la **concienciación** de las personas.

No es una ciencia exacta. Sus límites coinciden con los del ingenio humano,
que trabaja igual para el bien que para el mal. Toda medida preventiva
evita incidentes conocidos y, a la vez, es un reto que el atacante intenta
superar. Por eso el profesional de ciberseguridad es, en el fondo, un
**gestor de la incertidumbre**.

### Las tres reglas pragmáticas

| Regla | Lema | En la práctica |
|---|---|---|
| **Prevención** | Protegerse de lo conocido | Versiones y parches al día, herramientas contra el malware conocido |
| **Concienciación** | Alertar de lo desconocido | Protocolos de alarma ante lo sospechoso, con procesos automáticos y personas formadas |
| **Respuesta** | Prepararse para el caso peor | Mecanismos de respuesta rápida que contengan la incursión y limiten el daño |

Estas reglas recorren todo el módulo: prevención y concienciación en esta
unidad, detección en las de auditoría, IDS y SIEM, y respuesta en las de
investigación e implantación de medidas. La base práctica de esa
estrategia es un **SOC**. Su clave es analizar los incidentes en un entorno
experto y con información de incidentes anteriores, no una herramienta
concreta.

### El decálogo básico del CCN

El **Centro Criptológico Nacional (CCN)** publica y actualiza un informe con
los **principios generales en materia de ciberseguridad**. Incluye
recomendaciones y buenas prácticas y un **decálogo básico**:

1. **Cultura de la ciberseguridad.** La concienciación del empleado es uno
   de los pilares de la seguridad de la organización.
2. **Correo.** No abrir enlaces ni adjuntos de correos con cualquier indicio
   fuera de lo habitual.
3. **Software de seguridad.** Antivirus, antimalware, cortafuegos personales
   y borrado seguro son irrenunciables.
4. **Limitar la superficie de exposición.** Proteger el acceso a la
   información y, además, determinar qué servicios son estrictamente
   necesarios.
5. **Cifrar la información sensible** y revisar el mecanismo de cifrado para
   usar el más fuerte en cada momento.
6. **Contraseñas** adaptadas a la función, con doble factor o
   **multifactor**, y renovadas con frecuencia.
7. **Borrado seguro** cuando la información ya no se necesita o se retira el
   soporte.
8. **Copias de seguridad periódicas.** Son la mejor alternativa de
   recuperación ante ransomware, averías o borrados involuntarios. Deben ser
   frecuentes y **cuidadosas**: muchas réplicas y sin respaldar también el
   malware.
9. **Actualizar** aplicaciones y sistema operativo, que es protegerse de lo
   conocido.
10. **Revisar regularmente** la configuración de seguridad, los permisos de
    las aplicaciones y las opciones de seguridad.

### Los principios, en ejercicios

La unidad ilustra varios principios con prácticas. Las versiones
contenidas y comprobables están en los laboratorios de CyberForge.

| Principio | Qué muestra | Idea clave |
|---|---|---|
| 2 | Instalar un **RAT** en un PC y en un móvil | Cualquier acción del usuario puede activar un vector de infección. RAT significa *Remote Access Trojan* (malicioso) o *Remote Administration Tool* (legítimo): la herramienta es la misma y cambia la intención |
| 3 | El cortafuegos **UFW** | El cortafuegos es la herramienta protectora más efectiva en primera instancia y puede ser **hardware o software** |
| 4 | La **estructura en trípode** | Un cortafuegos separa Internet, la red interna y la **DMZ**. Solo los servidores frontera de la DMZ se exponen al exterior |
| 5 | **Cifrado asimétrico** | Se cifra con la clave **pública** del destinatario y solo su clave **privada** descifra. Firmando con la privada propia se garantiza la identidad del emisor |
| 6 | Diccionarios con **Crunch** y ataque con **John the Ripper** | Cada carácter y cada tipo de símbolo más multiplican el trabajo del atacante. Limitar las claves a 8 alfanuméricos lo reduce drásticamente |
| 10 | Las **reglas de Snort** | Las reglas de la comunidad están en `/etc/snort/rules`, y las propias, en `local.rules`, que las actualizaciones no tocan |

> **Ingeniería social.** En los ataques de diccionario, la forma de acortar
> la búsqueda es la ingeniería social: **espionaje de cualquier tipo**, ya
> sea a través de personas, de *stealers*, de *keyloggers* o de robots.
