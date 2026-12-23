## Resumen

### Ideas clave

- Una afirmación de una IA es una **hipótesis**, no una evidencia.
- Cada afirmación recibe un estado: **confirmada**, **indicio**,
  **no verificada** o **falsa**. Sin prueba a favor ni en contra, es no
  verificada.
- Flujo: **afirmación → evidencia → contraste → decisión**, con las salidas
  guardadas.
- Alucinaciones típicas: puertos, CVE, opciones de órdenes y defensas
  inexistentes. En DC-1, la IA dijo tres puertos (hay cuatro) y sugirió un WAF
  sin evidencia.
- El informe de Nikto de DC-1 tenía 7252 líneas casi iguales porque Drupal no
  conectaba con MySQL: ruido, no 7252 hallazgos.
- «Drupal 7» es la rama, no la versión. CVE-2018-7600 (SA-CORE-2018-002) afecta
  a 7.x anteriores a 7.58; hay parche aparte; se verifica sin explotar.
- `settings.php` guarda credenciales: no legible por otros ni escribible por el
  usuario web.
- Un modelo local protege la privacidad, no la exactitud. Los historiales en
  claro y el reenvío de todo el contexto son riesgos propios.

### Errores frecuentes

| Error | Corrección |
|:--|:--|
| Copiar al informe lo que dice la IA | Contrastar cada frase con una orden |
| «Drupal 7, luego vulnerable» | Rama es indicio; hace falta la versión y mirar el parche |
| Marcar como falso lo que no se ha comprobado | Es no verificado |
| Pasar a la IA un informe de Nikto entero | Filtrar y agrupar antes |
| Pegar secretos en un asistente | Minimizar; rotar lo que se filtró |
| Usar un exploit para «confirmar» | Verificar sin explotar dentro del alcance |

### Glosario

[Alucinación](#/biblioteca/conceptos/alucinacion) · [Falso positivo](#/biblioteca/conceptos/falso-positivo) · [Falso positivo por backport](#/biblioteca/conceptos/falso-positivo-backport) · [CVE](#/biblioteca/conceptos/cve) · [Nikto](#/biblioteca/conceptos/nikto) · [WhatWeb](#/biblioteca/conceptos/whatweb) · [Drupal](#/biblioteca/conceptos/drupal) · [Drupalgeddon 2](#/biblioteca/conceptos/drupalgeddon2) · [Nmap](#/biblioteca/conceptos/nmap) · [Soberanía de los datos](#/biblioteca/conceptos/soberania-datos) · [Trazabilidad](#/biblioteca/conceptos/trazabilidad) · [Preservación de evidencias](#/biblioteca/conceptos/preservacion-evidencias)

### Para ampliar

| Recurso | Organismo o proyecto | Para qué sirve |
|:--|:--|:--|
| [SA-CORE-2018-002](https://www.drupal.org/sa-core-2018-002) | Drupal | Aviso oficial: versiones afectadas y corregidas |
| [CVE-2018-7600](https://nvd.nist.gov/vuln/detail/CVE-2018-7600) | NVD (NIST) | Ficha del CVE |
| [Nmap Reference Guide](https://nmap.org/book/man.html) | Nmap Project | Opciones reales de `nmap` |
| [OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/) | OWASP | Riesgos de las aplicaciones con LLM, incluida la desinformación |
| [Documentación de Ollama](https://docs.ollama.com/) | Ollama | Configuración de un modelo local |

### Relación con otros temas

- Modelo local y su memoria: [modelos locales](#/asignaturas/ai-security/temas/llm-local-models).
- Copiloto en la terminal y sus historiales: [ShellGPT](#/asignaturas/ai-security/temas/terminal-copilot-shellgpt).
- Contenido hostil en las entradas: [inyección de prompts](#/asignaturas/ai-security/temas/prompt-injection-llm01).
- Cierre con informe y reflexión: [laboratorio dual DC-1](#/asignaturas/ai-security/temas/dual-lab-dc1).
