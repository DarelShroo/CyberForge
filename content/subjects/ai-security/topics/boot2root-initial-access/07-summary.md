## Resumen

| Idea | En una frase |
|:--|:--|
| Hallazgo → hipótesis → validación | Una versión detectada sugiere un CVE; solo la validación contra el objetivo lo confirma |
| CVE / CWE / CVSS | Identifican el caso, la causa y la gravedad: ninguno sustituye a la prueba |
| Drupalgeddon2 (CVE-2018-7600) | RCE sin autenticar en Drupal 7/8 por un fallo de validación en los arrays de render del Form API |
| Un check no concluyente | No es evidencia de seguridad: solo la validación real lo es |
| Validación en DC-1 | Metasploit o PoC, ejecución como `www-data`, identidad confirmada con `id`/`whoami` |
| Shell, reverse shell, listener | Formas de pasar de ejecutar un comando a tener una sesión interactiva, con trazabilidad |
| IA como apoyo | Copiloto (ShellGPT) o agente supervisado (OpenCode + MCP); nunca sustituye el juicio ni la validación humana |

### Lo que no cambia, pase lo que pase

- El vector solo se valida **contra DC-1**, dentro del alcance autorizado del
  reto.
- Lo aprendido aquí no es una plantilla para usar contra terceros: fuera de
  este laboratorio, repetirlo sin autorización es ilegal.
- Ni un *check* de versión ni una sugerencia de una IA prueban nada por sí
  solos: la evidencia se obtiene, se revisa y se documenta.

Con el acceso inicial confirmado y la identidad `www-data` verificada,
empieza la fase siguiente del reto: qué se puede ver y hacer desde dentro del
sistema, con los privilegios limitados que trae esa primera shell.

:::laboratorio
El laboratorio [DC-1: acceso inicial](#/laboratorios/boot2root-foothold)
recorre este tema de principio a fin sobre la máquina real del reto.
:::
