## Fundamentos de la protección de datos

En 2021 la AEPD impuso a un gran operador de telecomunicaciones una multa de
**8,15 millones de euros**, la mayor hasta entonces en España, por llamadas
comerciales a personas que se habían opuesto y por no controlar a sus
encargados. La dirección de ACME quiere saber **qué datos trata**, con qué
**base legal** y qué medidas debe aplicar.

### Fuentes del derecho de protección de datos

| Fuente | Qué aporta |
|:--|:--|
| **Constitución**, art. 18.4 | La ley limitará el uso de la informática para garantizar el honor y la intimidad. El **Tribunal Constitucional** (STC 292/2000) reconoció aquí un **derecho fundamental autónomo**: decidir sobre los propios datos |
| **Carta de Derechos Fundamentales de la UE**, art. 8 | Derecho a la protección de los datos personales |
| **RGPD**, Reglamento (UE) 2016/679 | **Directamente aplicable** en toda la UE. En vigor desde el 24 de mayo de 2016 y **aplicable desde el 25 de mayo de 2018** |
| **LOPDGDD**, LO 3/2018, de 5 de diciembre | Adapta y completa el RGPD en España: menores (consentimiento desde los **14 años**), DPD obligatorio por sectores, régimen sancionador y **derechos digitales** (desconexión digital, derecho al olvido en buscadores y redes, intimidad frente a la videovigilancia y la geolocalización en el trabajo…) |
| **Normas sectoriales** | LSSI-CE (comunicaciones comerciales, cookies), Ley General de Telecomunicaciones, LO 7/2021 (datos en el ámbito penal) |
| **Jurisprudencia** | La interpretación de los tribunales, en especial del TJUE |
| **Guías y resoluciones** | AEPD y Comité Europeo de Protección de Datos (CEPD) |

Sentencias que hay que conocer:
- **TJUE, Google Spain (C-131/12, 2014)**. Un buscador es responsable del
  tratamiento y debe retirar los enlaces a información inadecuada u obsoleta.
  Es el origen del **derecho al olvido**.
- **TJUE, Schrems I (2015) y Schrems II (C-311/18, 2020)**. Anularon el
  *Safe Harbor* y el *Privacy Shield* con EE. UU. por la vigilancia masiva.
  Hoy rige el **Data Privacy Framework** (2023).
- **STC 292/2000**. Reconoce la protección de datos como derecho
  fundamental distinto de la intimidad.

### Dato personal

Un **dato personal** es **cualquier información sobre una persona física
identificada o identificable**, directa o indirectamente, combinando datos.

| Sí es dato personal | No es dato personal |
|:--|:--|
| Nombre y apellidos, DNI, domicilio, teléfono | Datos de **personas jurídicas**: CIF, número de registro mercantil |
| **nombre.apellido@empresa.com** | Correos genéricos: **info@empresa.com**, atención al cliente |
| **Dirección IP**, identificador de cookie o de publicidad del móvil | Datos **anonimizados** de forma irreversible |
| Localización del móvil | Un DNI enmascarado (******45C) que no permite identificar a nadie por sí solo |
| Imagen y voz, matrícula, número de cliente | Estadísticas agregadas |

Los **datos seudonimizados** (por ejemplo, con el nombre sustituido por un
código y la tabla de correspondencias guardada aparte) **siguen siendo datos
personales**. Los **anonimizados** dejan de serlo, si la anonimización es
real.

**Categorías especiales** (art. 9 RGPD):
- origen étnico o racial;
- opiniones políticas;
- convicciones religiosas o filosóficas;
- afiliación sindical;
- datos genéticos;
- **datos biométricos** usados para identificar;
- datos de salud;
- vida u orientación sexual.

Su tratamiento está **prohibido salvo excepciones**:
- **consentimiento explícito**, salvo que la ley no lo permita;
- obligaciones laborales y de Seguridad Social;
- **interés vital**, como una urgencia médica;
- fundaciones o asociaciones con fines políticos, religiosos o sindicales,
  respecto de sus miembros;
- datos **hechos manifiestamente públicos** por el interesado;
- reclamaciones judiciales;
- **interés público esencial**, salud pública, medicina o investigación.

Los datos de **condenas e infracciones penales** tienen su propio régimen
(art. 10). Un número de tarjeta de crédito es un dato **delicado**, pero no es
una categoría especial.

> **Biometría.** La huella o la cara para fichar o controlar el acceso **no**
> se legitima solo porque se trate de empleados. Según el criterio de la AEPD
> (2023), el tratamiento debe ser **necesario y proporcionado**, normalmente
> requiere una EIPD y, si hay alternativas menos intrusivas (tarjeta, PIN),
> no suele estar justificado.

### Principios (art. 5 RGPD)

| Principio | Qué exige |
|:--|:--|
| **Licitud, lealtad y transparencia** | Tratar con una base legal, sin engaños, informando al interesado |
| **Limitación de la finalidad** | Fines determinados, explícitos y legítimos; no usar los datos para fines incompatibles |
| **Minimización** | Solo los datos adecuados, pertinentes y **necesarios** |
| **Exactitud** | Datos exactos y actualizados; suprimir o rectificar los inexactos |
| **Limitación del plazo de conservación** | Solo el tiempo necesario; después, bloqueo y supresión |
| **Integridad y confidencialidad** | Seguridad adecuada frente al acceso no autorizado, la pérdida o la destrucción |
| **Responsabilidad proactiva** | El responsable cumple **y puede demostrarlo**, con un enfoque basado en el riesgo |

> **Corrección al material.** El material incluye el **consentimiento** entre
> los principios. No lo es: es una de las **seis bases de legitimación**
> (art. 6), y muchas veces no es la adecuada. La «seguridad» y la
> «confidencialidad» forman un solo principio: integridad y confidencialidad.
> Si un examen basado en el material pregunta qué es un principio y ofrece
> «consentimiento», esa es la respuesta que espera, pero conviene saber que el
> RGPD no lo considera así.

### Bases de legitimación (art. 6 RGPD)

Todo tratamiento necesita **una** de estas bases:

| Base | Ejemplo en ACME |
|:--|:--|
| **Consentimiento** | Enviar ofertas de terceros |
| **Ejecución de un contrato** | Dar el servicio y **facturarlo**: la facturación es una finalidad del tratamiento |
| **Obligación legal** | Conservar las facturas para Hacienda; conservar los datos de tráfico para atender requerimientos judiciales (Ley 25/2007) |
| **Interés vital** | Localizar una llamada al 112 |
| **Misión de interés público o poder público** | Propia de las Administraciones |
| **Interés legítimo** del responsable o de un tercero, si prevalece sobre los derechos del interesado | Prevenir el fraude; mercadotecnia directa de productos propios similares, con derecho de oposición |

Los tratamientos «para fomentar el negocio del encargado» **no** son una base
de legitimación.

El **consentimiento** debe ser **libre, específico, informado e inequívoco**,
mediante una **acción afirmativa clara** (no valen las casillas
premarcadas). Debe poder **demostrarse**, ir separado de otros asuntos y
poder **retirarse tan fácilmente como se dio**.
