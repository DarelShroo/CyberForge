En esta fase de la práctica 3 conectas dos máquinas que no deberían verse
directamente: el **anfitrión**, que tiene la GPU y el modelo, y **Kali**, que
tiene las herramientas de auditoría. El objetivo es que Kali use el modelo
**sin abrir ningún puerto en la red** y sin salirse del alcance autorizado,
que es una sola máquina: DC-1.

### Qué vas a aprender

- Preparar tres equipos (anfitrión, Kali y DC-1) y comprobar que están listos
  antes de empezar.
- Dibujar quién escucha dónde: direcciones, puertos y sentido de cada
  conexión.
- Identificar DC-1 sin escanear el segmento de red.
- Montar un [túnel SSH inverso](#/biblioteca/conceptos/tunel-ssh-inverso) y
  demostrar con `ss` que solo escucha en
  [loopback](#/biblioteca/conceptos/loopback).
- Diagnosticar las averías más comunes.

### Por qué un túnel y no abrir el puerto

La idea ingenua es poner `OLLAMA_HOST=0.0.0.0` en el anfitrión y llamar desde
Kali a `http://IP_ANFITRION:11434`. Funciona, pero el motor no pide
autenticación: cualquier equipo de la red solo-anfitrión (y, con otra red,
cualquiera que llegue al puerto) podría usar tu GPU, leer los modelos y
enviarle texto. El túnel evita todo eso: el motor sigue escuchando solo en el
propio anfitrión y es SSH, con su cifrado y sus claves, quien lleva el tráfico.

### Mapa del tema

| Sección | Qué haces | Guía |
|:--|:--|:--|
| Preparación del entorno | Dejar listos anfitrión, Kali y DC-1 | LAB-IA-01 |
| Arquitectura de red | Dibujar y comprobar la topología | LAB-IA-02 |
| Identificar el objetivo | Localizar DC-1 sin escanear | |
| El túnel inverso | Entender cada opción de `ssh -R` | |
| Montar el túnel | Abrirlo y demostrarlo con `ss` | LAB-IA-04 |
| Incidencias | Diagnosticar fallos | |

La guía LAB-IA-03 (modelo local) pertenece al tema anterior,
[Modelos locales](#/asignaturas/ai-security/temas/llm-local-models). Las dos
guías se entregan en el laboratorio
[Ollama en tu equipo y un túnel SSH inverso hasta Kali](#/laboratorios/local-model-ssh-tunnel):
lo haces en tus máquinas y CyberForge evalúa las evidencias de cada fase.

:::precision Reglas de compromiso de toda la práctica
Objetivo único: **DC-1**. Quedan fuera el centro educativo, cualquier equipo
externo, el anfitrión y el servidor DHCP. No se usan APIs externas ni modelos
remotos, toda acción del agente se supervisa y no se aprueban herramientas MCP
de forma automática. Son las [reglas de compromiso](#/biblioteca/conceptos/roe)
de la práctica y se aplican desde la primera orden.
:::
