## Introducción

Leer `192.168.56.102/24` y saber al instante cuál es la red, cuántos
equipos caben y cuál es la dirección de difusión es una destreza básica en
seguridad: aparece al configurar un laboratorio, al escribir una regla de
cortafuegos, al acotar el alcance de una auditoría o al leer un registro.

Este tema cubre el direccionamiento **IPv4** e **IPv6**, el cálculo de
**subredes** con CIDR y el reparto eficiente de direcciones con **VLSM**.

### Qué vas a aprender

1. A leer una dirección IPv4 en binario, su máscara y su prefijo CIDR.
2. Los rangos especiales: privados (RFC 1918), *loopback*, APIPA, CGNAT,
   multidifusión.
3. A escribir y comprimir direcciones IPv6, y sus tipos principales.
4. A calcular dirección de red, difusión, rango útil y número de equipos.
5. A repartir un bloque entre varias redes de distinto tamaño con VLSM.

### Prerrequisitos

[Redes informáticas](#/asignaturas/foundations/temas/computer-networks).
Saber pasar números pequeños de decimal a binario ayuda, pero se repasa.

### Ruta del tema

| Sección | Nivel | Tiempo orientativo |
|:--|:--|:--|
| Direccionamiento IPv4 | Fundamental | 30 min |
| Direccionamiento IPv6 | Fundamental | 20 min |
| CIDR y subnetting | Fundamental | 45 min |
| VLSM | Fundamental y ampliación | 35 min |
