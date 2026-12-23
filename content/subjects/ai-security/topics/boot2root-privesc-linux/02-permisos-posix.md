## Permisos POSIX a fondo

Para entender una escalada por permisos hay que leer los [permisos POSIX](#/biblioteca/conceptos/permisos-posix) sin dudar. Son el mecanismo con el que Linux decide, en cada acceso, si lo permite o lo deniega.

### Las tres clases y los tres permisos

Cada fichero y cada directorio tiene un **propietario** (un usuario) y un **grupo**. Los permisos se definen para tres clases de sujeto:

- **u** (*user*): el propietario.
- **g** (*group*): los miembros del grupo del fichero.
- **o** (*others*): todos los demás.

Y para cada clase hay tres permisos:

| Símbolo | Sobre un fichero | Sobre un directorio |
|:--|:--|:--|
| `r` (lectura) | Leer su contenido | Listar los nombres que contiene |
| `w` (escritura) | Modificar su contenido | Crear, borrar o renombrar entradas |
| `x` (ejecución) | Ejecutarlo como programa | Entrar y atravesarlo (acceder a su interior) |

Que un permiso aplique se decide por la **primera clase que te corresponde**: si eres el propietario, mandan los bits `u` (aunque `o` sea más amplio); si no, y estás en el grupo, mandan los de `g`; si no, los de `o`.

### Notación simbólica: lo que muestra `ls -l`

`ls -l` presenta los permisos como diez caracteres: un tipo y tres tríos.

```text
-rwxr-xr--
│└┬┘└┬┘└┬┘
│ u  g  o
└ tipo (- fichero, d directorio, l enlace)
```

`-rwxr-xr--` significa: el propietario lee, escribe y ejecuta (`rwx`); el grupo lee y ejecuta (`r-x`); los demás solo leen (`r--`).

### Notación octal: tres (o cuatro) dígitos

Los mismos permisos se expresan como número en base 8. Cada permiso vale una potencia de dos dentro de su trío:

- `r = 4`, `w = 2`, `x = 1`. Se suman.

Así `rwx = 7`, `r-x = 5`, `r-- = 4`, y `-rwxr-xr--` es **`754`**. Para fijar la conversión:

| Octal | Símbolos | Octal | Símbolos |
|:--|:--|:--|:--|
| 7 | `rwx` | 3 | `-wx` |
| 6 | `rw-` | 2 | `-w-` |
| 5 | `r-x` | 1 | `--x` |
| 4 | `r--` | 0 | `---` |

### El cuarto dígito: SUID, SGID y sticky

Delante de los tres dígitos de permisos hay un cuarto, casi siempre `0`, para los **bits especiales**:

| Octal | Nombre | Simbólico | Qué hace |
|:--|:--|:--|:--|
| **4000** | SUID | `u+s` → `rws` en el trío `u` | El programa se ejecuta con el **euid del propietario** del fichero |
| **2000** | SGID | `g+s` → `rws` en el trío `g` | El programa se ejecuta con el grupo del fichero; en un directorio, los ficheros nuevos **heredan su grupo** |
| **1000** | sticky | `+t` → `rwt` en el trío `o` | En un directorio, solo el dueño de cada entrada puede borrarla (p. ej. `/tmp`) |

Por eso `-rwsr-xr-x` de un binario de `root` es **`4755`**: `4000` (SUID) + `755`. Si en lugar de `s` minúscula aparece una **`S` mayúscula**, el bit especial está puesto pero falta el `x` de esa clase (el bit sin el permiso de ejecución que lo haría efectivo).

### Separación de privilegios

El modelo POSIX permite el [mínimo privilegio](#/biblioteca/conceptos/minimo-privilegio): cada proceso y cada usuario deberían tener **solo** los permisos que necesitan. La cuenta de servicio del servidor web no necesita ser `root`; existe precisamente para que, si alguien la compromete, no herede el control del sistema. La escalada de privilegios es, vista así, el fracaso de esa separación: un permiso de más que permite cruzar la frontera entre una identidad y otra. Mantener esa frontera es [defensa en profundidad](#/biblioteca/conceptos/defensa-en-profundidad).
