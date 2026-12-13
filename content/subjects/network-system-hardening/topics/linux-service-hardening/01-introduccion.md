Un servidor recién instalado rara vez es un servidor seguro. Las distribuciones Linux priorizan que todo *funcione* nada más arrancar, y con el tiempo los sistemas acumulan cuentas que nadie recuerda, servicios que se instalaron "para una prueba" y configuraciones copiadas de un tutorial antiguo.

**Bastionar** (en inglés, *hardening*) es el proceso de revisar un sistema y reducir todo aquello que un atacante podría aprovechar, sin dejar de ofrecer el servicio para el que existe el sistema.

## ¿Por qué empezar por los servicios?

Los servicios de red son la **puerta de entrada** de un servidor. Un atacante remoto no puede abusar de un fichero mal protegido si antes no consigue entrar; y para entrar necesita algo que escuche en la red: un SSH mal configurado, una aplicación olvidada o un servidor web de pruebas.

Por eso este tema se centra en tres preguntas que cualquier administrador debería poder responder sobre sus servidores:

1. **¿Qué escucha en la red y por qué?**
2. **¿Quién puede entrar y cómo?**
3. **¿Qué puede hacer cada cuenta una vez dentro?**

## Qué vas a aprender

- A inventariar los servicios en escucha y decidir cuáles sobran.
- A revisar y endurecer la configuración del servidor SSH.
- A detectar cuentas peligrosas: privilegios de root encubiertos y contraseñas vacías.
- A proteger los ficheros que contienen los hashes de las contraseñas.
- A **verificar** cada cambio, y a hacerlo sin romper el servicio.

> Todo lo que se explica aquí lo aplicarás después en el laboratorio sobre un servidor Linux real y aislado, en el que cada medida se comprueba automáticamente.
