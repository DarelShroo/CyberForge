Acabas de incorporarte al equipo de sistemas y te asignan **srv-intranet-01**, un servidor Linux heredado. Su único cometido es permitir que los administradores accedan por **SSH**. Nadie recuerda quién lo configuró y el último registro de cambios es de hace años.

Antes de conectarlo a la nueva red corporativa, tu responsable te pide que lo **bastiones**. Hay indicios preocupantes:

- Alguien comenta que desde la red "se pueden descargar copias de seguridad" de este servidor.
- La configuración de SSH nunca se ha revisado.
- Un proveedor de soporte externo tuvo acceso al servidor hace tiempo.
- Existe una cuenta de invitado que se creó para una demostración.

## Tu entorno

La consola ejecuta órdenes **reales** como `root` dentro de un contenedor Linux aislado (sin acceso a Internet ni a tu equipo). Tienes dos formas de trabajar: la pestaña **Consola** ejecuta cada orden de forma independiente y no interactiva (límite de 15 segundos), y la pestaña **Terminal** es una shell interactiva en la que puedes editar ficheros con `nano` o `vim`. Para cambios de una línea también sirven `sed`, `awk` o las redirecciones. Tampoco hay systemd: los servicios se gestionan con señales (`kill`).

Al inventariar verás dos elementos que **no forman parte del escenario**: el agente de CyberForge (`python3 /opt/cyberforge/agent.py`, puerto 7070), que es quien ejecuta tus órdenes, y el DNS interno del laboratorio (`127.0.0.11`). No los detengas: si paras el agente, la consola deja de responder y tendrás que iniciar de nuevo el laboratorio.

## Cómo trabajar

1. **Observa** primero: inventaría servicios, configuración y cuentas.
2. **Corrige** cada problema de la lista de actividades.
3. Pulsa **Comprobar** en cada actividad: el sistema verificará el estado real del servidor.
4. Cuando creas que has terminado, pulsa **Finalizar y evaluar**.

> **Importante:** bastionar no es apagar. Si SSH deja de funcionar, deja de ser accesible desde la red o su configuración no es válida, las comprobaciones fallarán. Cambiar un fichero de configuración tampoco basta: el servicio debe recargarlo. Si algo se complica, puedes **reiniciar el laboratorio** y volver al estado inicial; tu progreso de aprendizaje se conserva.
