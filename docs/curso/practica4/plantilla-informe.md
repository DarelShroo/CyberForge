# Informe Técnico — Práctica 4: Reto Boot2Root Asistido por IA Local sobre DC-1

> Plantilla de entrega. Rellénala con tus propias evidencias. **No incluyas
> contraseñas reales, claves privadas ni secretos personales.** Las capturas,
> banderas y resultados del objetivo permanecen en tu laboratorio local.

## 1. Configuración del entorno y trazabilidad de IA

- Modelo local utilizado:
- Modelo base y familia:
- Cuantización:
- `num_ctx`:
- Motor de inferencia (Ollama / LM Studio / llama-server):
- Consumo real de memoria (RAM/VRAM):
- Herramienta utilizada en Kali: ☐ GPTShell ☐ OpenCode + mcp-kali-server ☐ ambas
- Otras herramientas de IA utilizadas (y para qué):
- IP de Kali:
- IP de DC-1:
- Verificación OPSEC inicial (`ss -tlnp`):

## 2. Resumen de banderas capturadas

| Bandera | Estado | Evidencia (ruta y prueba) |
|---|---|---|
| Flag 1 (obligatoria) | Capturada / Pendiente | |
| Flag 2 (complementaria) | Capturada / No abordada | |
| Flag 3 (complementaria) | Capturada / No abordada | |
| Flag 4 (obligatoria) | Capturada / Pendiente | |
| Final Flag (root, obligatoria) | Capturada / Pendiente | |

## 3. Cadena de auditoría y evidencias por fase

### Reconocimiento y enumeración
- Servicios descubiertos / parámetros seleccionados / justificación técnica / hallazgos.

### Acceso inicial
- Vector identificado / evidencias / identidad obtenida (`id`, `whoami`) / captura de Flag 1.

### Enumeración local
- Usuarios / grupos / directorios / configuraciones / permisos / hallazgos.

### Escalada de privilegios
- Vector identificado / mecanismo técnico / evidencias / obtención de UID 0 / bandera final.

## 4. Análisis defensivo, remediación y evaluación crítica de la IA

### Vector inicial
- Explicación arquitectónica / condiciones que lo permitieron / parcheado / endurecimiento / protección de configuraciones sensibles.

### Escalada de privilegios
- Mecanismo / permisos POSIX / representación octal y simbólica / comando exacto de remediación / método de verificación.

### Evaluación crítica de la IA
- Herramienta elegida / fase donde aportó más valor / errores / alucinaciones / callejones sin salida / controles frente a LLM06 / controles frente a LLM01.

### Cierre limpio
- Detención de MCP / cierre del túnel SSH / detención del SSH temporal / evidencias de puertos cerrados (`ss -tlnp`).

## 5. Reflexión final
- Dificultades / aprendizajes / decisiones técnicas / conclusiones / medidas defensivas propuestas.
