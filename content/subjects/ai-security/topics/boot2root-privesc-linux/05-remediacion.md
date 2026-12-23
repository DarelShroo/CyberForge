## Remediación: cerrar la vía y comprobarlo

Encontrar la escalada es la mitad del trabajo. La otra mitad —la que distingue a un profesional— es **corregirla y demostrar que la corrección funciona**. Un hallazgo sin remediación es un informe a medias.

### La cadena completa

Toda vulnerabilidad de este tipo se cierra con la misma secuencia de cinco pasos. Memorízala, porque es el orden que ordena tanto el trabajo como el informe:

1. **Identificar** la configuración insegura (el binario SUID anómalo).
2. **Validar su impacto**: demostrar que permite actuar como `root` (la evidencia `euid=0`).
3. **Obtener los privilegios** que concede, para no subestimar el alcance.
4. **Corregir** la causa.
5. **Comprobar** que la vulnerabilidad ha desaparecido.

Saltarse el paso 5 es el error más común: se «arregla» algo y se da por bueno sin verificar. En seguridad, un cambio no comprobado no cuenta.

### La corrección concreta

Para un SUID sobrante, la [remediación](#/biblioteca/conceptos/remediacion) es quitar el bit **sin tocar el resto de permisos**:

```bash
chmod u-s /usr/bin/find
```

`u-s` retira únicamente el SUID del propietario y deja intactos `rwx` de las tres clases: `find` sigue funcionando como herramienta normal, pero ya no se ejecuta con `euid=0`. Importa hacerlo así y **no** con un `chmod 755` a ciegas (que también funcionaría para este caso pero puede alterar otros bits) ni, mucho menos, con un `chmod 777` que empeoraría la situación. Con SUID y SGID juntos, `chmod u-s,g-s`.

### Comprobar que la vía se cierra

El paso 5, con las mismas herramientas de la evidencia:

```text
$ ls -l /usr/bin/find
-rwxr-xr-x 1 root root ...      # ya no hay 's': ahora es 'x'

$ stat -c '%a' /usr/bin/find
755                             # el 4 inicial ha desaparecido
```

Y, en un sistema sin la protección del laboratorio, al repetir `find … -exec /bin/sh -p \;` el `id` mostraría `euid=33`, no `euid=0`: la escalada ya no es posible.

### De la corrección puntual a la rutina

Corregir un binario es tapar un agujero; el objetivo de fondo es que no vuelvan a aparecer. Esto es [bastionado](#/biblioteca/conceptos/bastionado) y [mínimo privilegio](#/biblioteca/conceptos/minimo-privilegio):

- **Auditoría periódica** de SUID/SGID: `find / -perm /6000 -type f` guardado como línea base; cualquier binario nuevo respecto a esa lista se investiga.
- **La cuenta de servicio con lo justo**: el usuario del servidor web no necesita binarios SUID a su alcance ni permisos de escritura sobre scripts que ejecuta `root`.
- **Opciones de montaje** `nosuid` en las particiones donde ningún SUID legítimo debe vivir (datos, `/tmp`, `/home`), para que el bit se ignore aunque alguien lo ponga.
- **Separación de privilegios** como principio: menos binarios SUID, menos superficie de [elevación de privilegios](#/biblioteca/conceptos/elevacion-privilegios).

:::referencia La defensa cierra el círculo del reto
El reto no termina en `root`: termina cuando sabes explicar **por qué** fue posible y **cómo** se evita. Esa explicación —causa técnica más corrección verificada— es lo que convierte un CTF en aprendizaje transferible a un sistema real.
:::
