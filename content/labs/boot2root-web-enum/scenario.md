Estás en la **fase 2 de un reto Boot2Root** (*caja negra*) sobre la **DC-1 original de VulnHub**, que corre en tu VirtualBox. En la fase anterior identificaste la diana y viste que tiene un servidor web en el puerto 80; no sabes nada más. Antes de pensar en vulnerabilidades toca **enumerar la aplicación**: qué tecnología es, qué contenido expone y cuál es su versión. Lo que averigües aquí decide qué investigarás después, así que cada afirmación necesita una evidencia.

**CyberForge no ejecuta DC-1 ni ve tu red.** Trabajas desde tu Kali contra la web de la diana (`http://<IP_DIANA>`, la IP que descubriste en el laboratorio de reconocimiento) y entregas las salidas reales de las herramientas; CyberForge las evalúa. Recuerda el principio de la unidad: **un único objetivo autorizado**, y tus pruebas se limitan a él. En esta fase solo **identificas**: no se explota nada.

Las órdenes propuestas empiezan por `echo {{codigo}}`: tu código personal en la primera línea de cada captura demuestra que es tuya y de esta ejecución.

Lo que haces:

1. **Fingerprint.** Con `whatweb` o las cabeceras HTTP de `curl`, averigua qué servidor y qué aplicación declara la web. Es una pista, no una prueba: las cabeceras las controla el servidor.
2. **Contenido y códigos HTTP.** Descubre qué ofrece la web más allá de la portada. El `robots.txt` es, para un auditor, una lista de lo que el administrador consideraba sensible, y los códigos de respuesta distinguen lo que existe, lo prohibido y lo que no está.
3. **Versión y vector candidato.** Contrasta la identidad del CMS con varias evidencias independientes, busca qué vulnerabilidades públicas afectan a esa versión y plantea una hipótesis razonada. Es un **candidato**, no un resultado: comprobarlo es la fase siguiente.

Conceptos de apoyo: [fingerprinting](#/biblioteca/conceptos/fingerprinting), [enumeración](#/biblioteca/conceptos/enumeracion), [fuzzing web](#/biblioteca/conceptos/fuzzing-web), [wordlist](#/biblioteca/conceptos/wordlist), [SecLists](#/biblioteca/conceptos/seclists), [gobuster](#/biblioteca/conceptos/gobuster) y [HTTP 403](#/biblioteca/conceptos/http-403).
