## Fuentes abiertas y desarrollo seguro

Julián se incorpora a un proyecto con una **aplicación web** expuesta a
Internet. Le preocupa que un fallo no previsto en el código cause un impacto
serio: **indisponibilidad**, **ejecución remota de código** o **compromiso de
datos personales**. Además, las bibliotecas y parte del código que va a usar
están publicados en GitHub.

### Qué es el software de fuentes abiertas

Es software de **fácil acceso**, publicado y por lo general **libre**: el
código fuente está a disposición de cualquiera para usarlo, estudiarlo y
modificarlo según su licencia. Durante décadas lo habitual fue el software
**cerrado o propietario**, cuyo código no es accesible.

Hoy buena parte del código de las aplicaciones web está en **repositorios
públicos**. Eso aporta ventajas, pero también **exposición**: como se vio en
la unidad anterior, cuanto más expuesto está un código, más vulnerabilidades
se encuentran en él.

### Ventajas

| Ventaja | Por qué |
|:--|:--|
| **Estabilidad** | Usuarios y programadores expertos revisan el código y lo mejoran; más estabilidad suele significar software más seguro, que valida mejor los datos con los que trabaja |
| **Coste** | La comunidad reduce el coste de desarrollo, depuración y pruebas |
| **Innovación colectiva** | La comunidad revisa, propone y mejora |
| **Mejoras** | Quien usa el código lo adapta y le da nuevos usos, y el original se depura y se potencia |

El movimiento de las fuentes abiertas está **ampliamente aceptado** por
empresas y programadores, y muchas compañías lo han incorporado a su forma de
trabajar: ha cambiado el paradigma del desarrollo de software.

### La otra cara: muchos ojos no son una garantía

> **Matiz (ampliación de CyberForge).** «Si hay una vulnerabilidad, la
> comunidad la detectará» es cierto solo si alguien **mira**. Muchos
> proyectos críticos los mantienen una o dos personas voluntarias:
> *Heartbleed* (OpenSSL, 2014) estuvo dos años en el código, y la puerta
> trasera de **XZ Utils** (CVE-2024-3094) la introdujo un colaborador que se
> ganó la confianza del mantenedor durante años. Lo abierto **permite**
> auditar; no significa que se haya auditado.

Por eso, al usar componentes de terceros (abiertos o no):

- Elegir proyectos **mantenidos** (actividad reciente, varios mantenedores,
  política de seguridad publicada, avisos de seguridad gestionados).
- Fijar **versiones** y comprobar la **integridad** de lo que se descarga.
- Mantener un inventario de componentes (**SBOM**) y vigilar sus
  vulnerabilidades: lo trata el tema
  [Gestión de vulnerabilidades](#/asignaturas/secure-deployment/temas/vulnerability-management).
- Actualizar: «componentes vulnerables y obsoletos» es uno de los riesgos
  del Top 10 de OWASP (siguiente sección).
