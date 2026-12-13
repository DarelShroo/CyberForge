## Sistemas de copias de seguridad

**Caso práctico.** Con el auge del *ransomware*, las copias han salvado a
muchas empresas de perder años de trabajo o de cerrar. Pero otras, aun
teniendo copias, no pudieron recuperarse: **el ataque cifró también las
copias**. Requisito clave de la política: **al menos una copia fuera de las
instalaciones** (y fuera del alcance del atacante).

### Las copias son un sistema crítico

- Los atacantes incluyen en su plan **destruir el sistema de copias y las
  propias copias**, para que no se pueda restaurar.
- El sistema de copias se protege como **crítico**: acceso solo para quien
  hace las copias, si es posible por una **red dedicada**, con defensa en
  profundidad.
- Una copia **fuera del sistema**: en un proveedor en la nube o en soportes
  externos guardados con **seguridad física** (caja fuerte, armario o sala
  con control de acceso).

### Qué copiar y cómo

- Los **datos** y también las **configuraciones** del sistema: sin ellas, la
  vuelta a la normalidad es lenta o imposible aunque los datos estén a salvo.
- Un **manual de recuperación ante desastres** y **simulacros de
  restauración** periódicos para comprobar que lo copiado basta.
- **Prioridades** según la **criticidad** del sistema y de la información;
  **dimensionar** la infraestructura según el volumen y el **tiempo de
  retención**.
- Comprobar la **integridad** de cada copia (sumas SHA-256) y **probar a
  restaurar** cada cierto tiempo. Una copia que nunca se ha restaurado no es
  una garantía.
- Aunque las copias estén al día, siempre hay un periodo de **pérdida del
  servicio** mientras se recupera el sistema; cuanto más antigua la última
  copia, mayor la pérdida de datos.

### La regla 3-2-1

- **3** copias actualizadas de los datos (contando el original),
- en **2** medios o soportes distintos,
- **1** de ellas fuera de las instalaciones.

> **Matiz.** El material formula el último punto como «almacenada de manera
> *off-line*». La regla clásica pide una copia **fuera de las instalaciones**
> (*off-site*). Frente al *ransomware* se recomienda además que una copia
> sea **desconectada o inmutable** y que se verifiquen sin errores: es la
> variante **3-2-1-1-0** (una *offline*/inmutable, cero errores en la
> verificación). Y la copia que sale del edificio va **cifrada**.

Complementa al plan de copias el **plan de recuperación ante desastres**.

### Ejemplo en Linux (ampliación de CyberForge)

```text
tar -czf /srv/copias/datos-$(date +%F).tar.gz -C /srv datos
cd /srv/copias && sha256sum datos-*.tar.gz > SHA256SUMS
gpg -c -o /media/externo/datos-$(date +%F).tar.gz.gpg datos-$(date +%F).tar.gz
mkdir -p /tmp/prueba && gpg -d /media/externo/datos-*.gpg | tar -xzf - -C /tmp/prueba
diff -r /srv/datos /tmp/prueba/datos && echo "restauración verificada"
```
