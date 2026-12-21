Un investigador externo avisa a **Cierzo Logística** (empresa ficticia) de
que «ha visto una clave» en el repositorio `portal-envios`, que estuvo
accesible para todo el equipo y para un cliente durante la demo de
noviembre. El administrador asegura que «ya está borrado» y que además
limpió el historial. El equipo DFIR detuvo el servicio Git, copió el
directorio del repositorio del servidor y te entrega la evidencia con su
cadena de custodia. Tu trabajo es averiguar **qué se expuso, dónde, desde
cuándo y si la limpieza sirvió**, y proponer la respuesta.

:::fundamental Reglas de compromiso
- Solo análisis forense **de lectura**. No se usa ninguna credencial
  encontrada, no se intenta autenticar con ellas ni se prueban contra
  ningún servicio, aunque parezcan válidas.
- En todo lo que entregues, cada secreto aparece **como mucho con sus 8
  primeros caracteres**. Las comprobaciones rechazan las entregas que
  muestren más.
- La evidencia original no se modifica: se verifica su huella y se trabaja
  sobre una copia.
:::

Las credenciales del caso son **falsas**, se generan al montar el
laboratorio y no hay red. Las reglas son las mismas que en un caso real o
que con el repositorio de entrenamiento `trufflesecurity/test_keys`, y aquí
se practican igual.

### Objetivo

Reconstruir la exposición de credenciales en un repositorio Git a partir
de su historial completo, no solo de HEAD. También documentarla con
evidencias reproducibles y priorizar la respuesta al incidente: primero
revocar y después limpiar.

### Conceptos relacionados

- Objetos, DAG, referencias y alcanzabilidad: [forense de repositorios Git](#/asignaturas/digital-forensics/temas/forense-repositorios-git).
- Prevención (gestión de secretos, hooks, ramas protegidas, servidor Git): [Git seguro y publicación de versiones](#/asignaturas/secure-deployment/temas/git-secure-release) con su [laboratorio](#/laboratorios/aceleracoin-secure-release), y [despliegue seguro y DevOps](#/asignaturas/secure-deployment/temas/despliegue-seguro-devops) con el laboratorio [integración y despliegue continuos](#/laboratorios/pipeline-despliegue). Aquí no se repiten: este laboratorio empieza cuando la prevención ya ha fallado.
- Adquisición, hash y cadena de custodia: [introducción al análisis forense](#/asignaturas/digital-forensics/temas/introduccion-forense).

### Entorno y preparación

| Ruta | Contenido |
|:--|:--|
| `/root/caso/evidencia/portal-envios.git.tar.gz` | Copia del directorio del repositorio bare del servidor (evidencia E1) |
| `/root/caso/evidencia/cadena-custodia.txt` | Huella SHA-256, método de adquisición y traspasos |
| `/root/caso/limpieza/portal-envios-limpio.git` | El repositorio del servidor después de la limpieza del administrador |
| `/root/caso/trabajo/` | Tu copia de trabajo (vacía al empezar) |
| `/root/caso/entrega/` | Tus entregables |

Hay Git 2.39, Python 3 y las herramientas habituales. **gitleaks no está
instalado y no hay Internet**: la fase de escaneo se hace con el
procedimiento alternativo, que es lo que harías en un equipo sin la
herramienta. El uso real de gitleaks sobre `test_keys` y `terragoat` está
en la sección de escaneo del tema.

### Procedimiento

1. **Adquisición**: verificar la huella y extraer la copia de trabajo.
2. **Referencias**: comparar HEAD con todo el DAG.
3. **Inventario**: los secretos alcanzables, con commit, fichero, tipo,
   valor redactado y visibilidad.
4. **Inalcanzable**: el commit que sobrevivió a un push forzado.
5. **Escaneo**: informe JSON con clasificación de falsos positivos.
6. **Preservación**: bundle reproducible con su huella.
7. **Limpieza**: verificar la reescritura del administrador.
8. **Dictamen**: el informe completo con la respuesta al incidente.

Las siete primeras actividades tienen una respuesta concreta. El dictamen
se comprueba solo en su estructura y su contenido mínimo; su calidad la
valora quien lo lee.

:::laboratorio Entrega fuera de la plataforma
Si tu docente pide la memoria en Markdown, `dictamen.md` sigue su
estructura: trazabilidad del entorno y uso de IA, inspección de ramas,
inventario, evidencias, dictamen técnico, respuesta a incidentes y
verificación. La ampliación con `bridgecrewio/terragoat` se hace en tu
equipo (sección de infraestructura como código del tema).
:::
