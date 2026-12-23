## De la enumeración a un primer acceso

El tema anterior dejó un inventario: puertos, versiones, tecnología web. Este
tema responde a la pregunta que abre la fase 3 del reto: de todo lo que sabes
del objetivo, **¿qué debilidad concreta se puede aprovechar, y cómo lo
demuestras sin adivinar?**

El recorrido tiene tres momentos que no se pueden saltar:

1. **Hallazgo.** Una versión de software observada (no supuesta).
2. **Hipótesis.** Una vulnerabilidad candidata, con sus condiciones exactas de
   explotación, contrastada contra fuentes fiables.
3. **Validación.** Una comprobación real, contra el único objetivo autorizado,
   que confirma o descarta la hipótesis con evidencia.

Saltarse la validación y lanzar un exploit «porque la versión coincide» es el
error más común del principiante: una versión compatible es una condición
**necesaria**, no suficiente. El caso de estudio de este tema es
**CVE-2018-7600**, conocida como
[Drupalgeddon2](#/biblioteca/conceptos/drupalgeddon2), la vulnerabilidad real
que da acceso inicial en DC-1.

### Qué vas a aprender

- A pasar de una versión detectada a una hipótesis de vulnerabilidad usando
  [`searchsploit`](#/biblioteca/conceptos/searchsploit) y las bases de datos
  públicas (NVD), y a descartar falsos positivos.
- Qué son [CVE](#/biblioteca/conceptos/cve), [CWE](#/biblioteca/conceptos/cwe)
  y [CVSS](#/biblioteca/conceptos/cvss) y para qué sirve cada uno.
- Qué es Drupalgeddon2: la causa técnica, las versiones afectadas, los
  requisitos y por qué un *check* no concluyente no prueba que el sistema sea
  seguro.
- A validar el vector **solo contra DC-1**, con
  [Metasploit](#/biblioteca/conceptos/metasploit) o con una prueba de
  concepto, y a comprobar la identidad obtenida.
- A distinguir shell interactiva,
  [reverse shell](#/biblioteca/conceptos/reverse-shell) y
  [listener](#/biblioteca/conceptos/listener) a nivel conceptual, y a mantener
  trazabilidad de cada acción.
- A usar [ShellGPT](#/biblioteca/conceptos/shell-gpt) como copiloto u
  [OpenCode](#/biblioteca/conceptos/opencode) con
  [MCP](#/biblioteca/conceptos/mcp) como agente supervisado para investigar el
  vector, siempre bajo
  [supervisión humana](#/biblioteca/conceptos/human-in-the-loop).

### Límite ético y de alcance

Este tema explica **un** caso real (Drupalgeddon2 sobre DC-1) con el detalle
necesario para entenderlo, razonarlo y validarlo. No es un generador de cargas
reutilizables contra terceros: fuera de DC-1, nada de lo que aprendes aquí te
autoriza a probarlo contra otro sistema. El [reconocimiento
activo](#/biblioteca/conceptos/reconocimiento-activo) y la explotación solo
tienen sentido dentro de las reglas de enfrentamiento del reto.

:::laboratorio
El laboratorio [DC-1: acceso inicial](#/laboratorios/boot2root-foothold)
aplica este tema: de la hipótesis sobre la versión de Drupal a la validación
del vector y la primera bandera.
:::
