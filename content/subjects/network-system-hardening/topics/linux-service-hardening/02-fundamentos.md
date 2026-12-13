El bastionado no es una lista de comandos mágicos, sino la aplicación sistemática de unos pocos principios. Si entiendes los principios, sabrás qué hacer también con servicios que no aparecen en ninguna guía.

## Superficie de ataque

La **superficie de ataque** es el conjunto de puntos por los que un sistema puede ser atacado: puertos abiertos, servicios, cuentas, ficheros accesibles, software instalado… Cada elemento innecesario es un riesgo sin beneficio a cambio.

> **Regla práctica:** lo que no se usa, se desactiva; lo que no se necesita, se desinstala.

## Mínimo privilegio

Cada usuario, proceso y servicio debe tener **solo los permisos imprescindibles** para su función, y nada más. Si una cuenta de soporte solo necesita leer registros, no debe tener privilegios de administrador; si un fichero solo debe leerlo `root`, nadie más debe poder abrirlo.

## Defensa en profundidad

Ninguna medida es infalible, así que se superponen varias capas. Aunque SSH no permita entrar como `root`, conviene igualmente que no haya cuentas sin contraseña, que los hashes no sean legibles y que no haya servicios expuestos de más. Si una capa falla, la siguiente sigue protegiendo.

## Seguro por defecto… y verificado

Una configuración segura debe ser la **opción por defecto**, no algo que se activa "cuando haya tiempo". Y todo cambio debe **verificarse**:

- ¿El cambio se ha aplicado realmente? (un fichero editado no significa un servicio reconfigurado).
- ¿El servicio sigue funcionando? Un SSH "muy seguro" que no arranca deja al administrador fuera del servidor.

## La disponibilidad también es seguridad

La seguridad de la información protege la **confidencialidad**, la **integridad** y la **disponibilidad**. Apagar un servicio necesario o romper la configuración de SSH no es bastionar: es provocar una incidencia. En el laboratorio, las comprobaciones fallarán si "arreglas" algo dejando el servicio caído.

## Guías de referencia

No hace falta inventar el bastionado desde cero. Existen guías reconocidas que recogen configuraciones recomendadas por sistema y servicio, como los **CIS Benchmarks** del Center for Internet Security o las **guías CCN-STIC** del Centro Criptológico Nacional. Este tema aplica algunas de sus recomendaciones más básicas y universales.
