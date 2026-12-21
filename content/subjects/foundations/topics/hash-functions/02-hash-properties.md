## Propiedades de las funciones hash

Una función hash **criptográfica** cumple cinco propiedades. Cada una
explica un uso concreto:

| Propiedad | Qué significa | Para qué sirve |
|:--|:--|:--|
| **1. Determinismo** | La misma entrada produce **siempre** el mismo hash, en cualquier equipo | Comparar huellas calculadas en sitios distintos (el publicador y quien descarga) |
| **2. Longitud fija** | El resumen mide siempre lo mismo, sea la entrada una letra o un disco de 2 TB | Almacenar y comparar huellas fácilmente |
| **3. Efecto avalancha** | Un cambio mínimo en la entrada cambia **aproximadamente la mitad** de los bits del resultado | Cualquier alteración, por pequeña que sea, se nota |
| **4. Unidireccionalidad** (resistencia a la preimagen) | Dado un hash, no se puede calcular una entrada que lo produzca | Guardar huellas sin revelar el contenido |
| **5. Resistencia a colisiones** | No se pueden encontrar en la práctica **dos entradas distintas** con el mismo hash | Que una huella identifique un único contenido (firmas, certificados) |

### Los ejemplos del material

Una sola letra en mayúscula o minúscula:

```text
SHA-256("Ciberseguridad") = 7dc44520181a8c617093d471b8d34cb88890205159fbf258f15eccd0504a2e9d
SHA-256("ciberseguridad") = 99c823f773917cb7bc439d9b75917de996e0c6c4741e676addace75057d1e277
```

Los dos resúmenes no se parecen en nada: de sus 256 bits, **124 son
distintos**, muy cerca de la mitad que predice el efecto avalancha. Y los
dos miden lo mismo (64 caracteres hexadecimales), igual que el de una
cadena vacía o el de un fichero enorme:

```text
SHA-256("")                = e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
SHA-256("Ciberseguridad.") = 05108d7c82b31a5cc43b4b2104edb090339b07deae8abc95664994adacfe7b95
```

```bash
# Compruébalo tú: misma entrada, mismo hash (determinismo)
echo -n "Ciberseguridad" | sha256sum
echo -n "ciberseguridad" | sha256sum
```

:::precision Infinitas entradas, número finito de hashes
Como hay infinitas entradas posibles y solo 2²⁵⁶ resúmenes distintos, las
colisiones **existen** por fuerza. «Resistencia a colisiones» significa que
**encontrar** una es computacionalmente inviable: con SHA-256, el mejor
ataque genérico necesita del orden de 2¹²⁸ operaciones (por la «paradoja del
cumpleaños», basta con la raíz cuadrada del número de resúmenes).
:::

### Qué NO hace un hash

- **No cifra**: no hay clave y no se recupera el contenido.
- **No autentica por sí solo**: si un atacante cambia un fichero, también
  puede publicar su nuevo hash. La huella debe obtenerse por un **canal de
  confianza** (la web oficial con HTTPS, una firma digital) o combinarse con
  una clave (HMAC, en
  [criptografía aplicada](#/asignaturas/foundations/temas/applied-cryptography)).
- **No protege contraseñas débiles**: el hash de `123456` se encuentra en
  cualquier tabla precalculada. Para contraseñas se usan funciones de
  derivación lentas con sal (sección «Contraseñas»).

### Dónde se usan

| Uso | Propiedad clave |
|:--|:--|
| Verificar descargas e imágenes de máquinas virtuales | Determinismo y avalancha |
| Integridad de evidencias forenses | Resistencia a colisiones |
| Almacenar contraseñas (con KDF y sal) | Unidireccionalidad |
| Firma digital (se firma el hash, no el documento entero) | Resistencia a colisiones |
| Git (identificador de cada *commit*) | Determinismo |
| Cadenas de bloques y *Proof of Work* | Avalancha y unidireccionalidad (ver [Proof of Work](#/asignaturas/foundations/temas/proof-of-work)) |
