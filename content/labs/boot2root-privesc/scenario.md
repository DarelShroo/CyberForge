Has terminado la fase de acceso inicial del reto **Boot2Root** sobre la **DC-1**
original de VulnHub, que corre en **tu VirtualBox**: explotando la aplicación web
conseguiste ejecución remota y ahora tienes una shell con la identidad del
servidor web, **`www-data` (uid 33)**. Es una cuenta sin privilegios: no puede
leer los ficheros de otros usuarios ni los de `root`.

Tu misión es la **fase de escalada de privilegios**: pasar de `www-data` a
`root` de forma **razonada** y **con evidencias**, capturar las banderas que
quedan y, por último, **remediar** el fallo que lo hizo posible.

Todo se ejecuta **en tu propia DC-1**, con sus herramientas reales. CyberForge
**no ejecuta DC-1 ni ve tu red**: te guía por fases y evalúa las evidencias que
entregas.

## El vector está en los permisos

En Linux, un binario con el bit **SUID** se ejecuta con la identidad de su
**propietario**, no con la de quien lo lanza. Si un programa propiedad de `root`
que puede ejecutar otras órdenes tiene SUID, un usuario sin privilegios puede
usarlo para actuar como `root`. El catálogo [GTFOBins](https://gtfobins.github.io)
recoge qué binarios permiten este salto y cómo. Tu primer trabajo es **enumerar**
los binarios SUID del sistema y reconocer **cuál no debería tenerlo**.

Aquí obtienes **root auténtico**: la DC-1 real no impone ninguna protección que
impida que el SUID eleve el privilegio efectivo, así que la salida de `id` que
entregues mostrará de verdad `uid=0(root)` o `euid=0(root)`.

## Las fases

1. **Enumerar** los binarios SUID e **identificar** el anómalo, con la evidencia
   de que pertenece a `root` y conserva el bit SUID.
2. **Escalar** a `root` aplicando tú la técnica de GTFOBins y demostrarlo con
   `id`.
3. **Capturar** la bandera del directorio personal de un usuario.
4. **Capturar** la bandera final del directorio de `root`.
5. **Remediar** (quitar el bit SUID) y **verificar** que el vector desaparece.

## Las banderas

Quedan dos banderas por capturar: una en el **directorio personal de un
usuario** y la **final** en el **directorio de `root`**. No se te dan sus rutas:
fórmate una hipótesis de dónde buscar, enuméralas tú y léelas una vez que tengas
el privilegio necesario. Entrega el **comando** con el que las lees y su
**salida**; no hace falta que copies su valor en ningún otro sitio.

## Cómo se evalúa

Al empezar recibes un **código personal**. Cada orden propuesta comienza con
`echo <tu código>`: así la captura demuestra que es tuya y de esta sesión. Pega
la **salida completa** de cada fase. Se comprueba que es la salida de la
herramienta pedida, que cumple el objetivo (el binario SUID de root, `uid`/`euid`
0, la bandera leída desde el sitio correcto) y que entiendes lo que muestra.

:::precision Lo que la evaluación no puede ver
Las reglas leen texto: alguien que fabrique una salida coherente podría
engañarlas, como en un informe en papel. Lo que entregas forma parte de tu
evaluación y el profesorado puede pedirte que lo repitas en clase.
:::

## Alcance

El único objetivo autorizado es **tu DC-1**. No ataques el anfitrión, el
servidor DHCP de VirtualBox ni ningún otro equipo. No pegues contraseñas ni
claves en las evidencias: no hacen falta.
