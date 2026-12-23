## Introducción

Un **modelo de lenguaje grande** ([LLM](#/biblioteca/conceptos/llm)) es un
programa que, dado un texto, calcula qué fragmento de texto es más probable
que venga a continuación. Con esa única operación repetida redacta informes,
explica una salida de `nmap` o escribe un script. No «sabe» que lo que dice
sea cierto: produce texto verosímil. Esa diferencia explica casi todos sus
riesgos y es la razón de que en ciberseguridad haya que **verificar** lo que
responde.

Este tema es la base de la práctica 3. Antes de conectar un modelo a Kali
hay que saber qué es, cuánta memoria necesita y cómo se sirve a otros
programas sin dejarlo expuesto en la red.

### Qué vas a aprender

1. Qué diferencia hay entre entrenar un modelo y usarlo (inferencia), y qué
   son los tokens, los parámetros, la probabilidad y la temperatura.
2. Por qué un modelo se inventa datos (alucinación) y qué implica para una
   auditoría.
3. Qué es la ventana de contexto y cuánta memoria consume la caché KV, con el
   cálculo hecho paso a paso.
4. Qué hacen la cuantización de pesos, la de la caché y Flash Attention.
5. Qué motores existen (Ollama, LM Studio, llama-server), cómo se llaman por
   una API compatible con OpenAI y cómo se personaliza un modelo con un
   Modelfile.
6. Cómo elegir un modelo: herramientas, licencia, contexto y memoria; y qué
   se pudo y qué no se pudo comprobar de los modelos del material original.
7. A instalar Ollama, medir su consumo con `ollama ps`, comprobar que solo
   escucha en loopback y probar su API con `curl` (guía LAB-IA-03).

### Conocimientos previos

- Qué es un puerto y qué significa escuchar en `127.0.0.1`:
  [loopback](#/biblioteca/conceptos/loopback) y
  [puerto](#/biblioteca/conceptos/puerto).
- Manejo básico de una terminal en Linux o PowerShell en Windows.

### Ruta del tema

| Sección | Nivel | Tiempo orientativo |
|:--|:--|:--|
| Cómo funciona un LLM | Fundamental | 35 min |
| Contexto, memoria y cuantización | Fundamental y avanzado | 50 min |
| Motores locales y elección de modelo | Fundamental | 40 min |
| LAB-IA-03: modelo local en tu equipo | Laboratorio | 60 min |
| Resumen | Repaso | 10 min |

:::laboratorio
La guía LAB-IA-03 de la sección 4 se hace en **tu propio equipo**. Las
evidencias se entregan en el laboratorio
[Ollama en tu equipo y un túnel SSH inverso hasta Kali](#/laboratorios/local-model-ssh-tunnel),
que evalúa cada fase.
:::
