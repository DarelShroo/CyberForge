## Hashes en la consola

### Linux, macOS y Git Bash

```bash
# Hash de un texto (sin salto de línea final)
echo -n "AceleradoraCiber2026" | sha256sum
# 8e2d779b4e3b33777aa3a9a4aa3d2a49f99ba9e617e8b9c12fed6848fe226755  -
echo -n "AceleradoraCiber2026" | md5sum
# 805296bf0636c36a12e915a13065bb72  -

# Hash de un fichero
sha256sum evidencia.txt

# Manifiesto de integridad: guardar las huellas…
sha256sum evidencia.txt > checksums.sha256
# …y verificarlas más tarde
sha256sum -c checksums.sha256
# evidencia.txt: OK
```

Si después se altera **un solo carácter** del fichero, la verificación
falla:

```text
evidencia.txt: FAILED
sha256sum: WARNING: 1 computed checksum did NOT match
```

El manifiesto puede incluir muchos ficheros (`sha256sum *.pdf >
checksums.sha256`) y es la forma habitual de entregar evidencias o
publicar descargas.

### Por qué `echo -n`

`echo` añade un **salto de línea** (`\n`) al final de lo que escribe, y ese
carácter forma parte de la entrada del hash. Por el efecto avalancha, el
resultado es completamente distinto:

```text
echo -n "AceleradoraCiber2026" | sha256sum  →  8e2d779b…48fe226755
echo    "AceleradoraCiber2026" | sha256sum  →  4d751331…8ce29830
```

Las dos huellas son correctas: corresponden a dos entradas distintas. El
error está en **comparar** una huella calculada con `-n` con otra calculada
sin él. Con ficheros ocurre lo mismo: un fichero creado con
`echo "texto" > f.txt` termina en salto de línea, y su hash incluye ese
carácter.

:::precision Corrección sobre los resultados de la práctica 2
En los resultados de la práctica de clase, el hash anotado para
`aceleradoraCiber2026` (con la primera letra cambiada),
`d4179e186da02f2e0e7d458b615354120aed43adc8ec0626551568921bbe4906`,
corresponde a la cadena **con** salto de línea (`echo` sin `-n`), mientras
que el de `AceleradoraCiber2026` se calculó **sin** él. Para comparar solo
el efecto de cambiar la letra, los dos deben calcularse igual: con
`echo -n`, `aceleradoraCiber2026` da
`39e1f95818ab135b3ea6663ea68eaa868b5b966ecc1afac7549b923f370587f9`. La
conclusión de la práctica (un cambio mínimo transforma todo el hash) sigue
siendo válida.

Lo mismo conviene revisar en otros dos resultados. La bandera del reto 3,
`b8422a39…`, es el SHA-256 de `CodificarNoEsCifrar_FIA2026` **con** salto de
línea; sin él sería `185be901…`. Cuál es la buena depende de cómo pida el
enunciado calcularla. La huella del reto 4, `dff9e9d8…`, también incluye el
salto de línea, y ahí es correcta: es el hash del **fichero**
`evidencia.txt`, creado con `echo`, que termina en ese carácter.
:::

### Windows PowerShell

```powershell
# Hash de un fichero (el resultado se muestra en mayúsculas)
Get-FileHash .\evidencia.txt -Algorithm SHA256
Get-FileHash .\evidencia.txt -Algorithm MD5

# Comparar con la huella publicada (-eq no distingue mayúsculas)
(Get-FileHash .\evidencia.txt -Algorithm SHA256).Hash -eq "dff9e9d8cb7ed4fa21c02c420204c17ef68e1f3891b309aed304b52620f52f53"

# Hash de un texto, sin salto de línea (equivale a echo -n)
$bytes = [Text.Encoding]::UTF8.GetBytes("AceleradoraCiber2026")
Get-FileHash -InputStream ([IO.MemoryStream]::new($bytes)) -Algorithm SHA256
```

En `cmd.exe` existe además `certutil -hashfile evidencia.txt SHA256`.

:::precision Mayúsculas y codificación
- `8E2D…` y `8e2d…` son **el mismo hash**: la representación hexadecimal no
  distingue mayúsculas de minúsculas.
- En **Windows PowerShell 5.1**, `"texto" > f.txt` guarda el fichero en
  **UTF-16 con BOM**, no en UTF-8: sus bytes (y su hash) son distintos de los
  del mismo texto creado en Linux. PowerShell 7 usa UTF-8 sin BOM. Para
  comparar hashes entre sistemas, el **contenido en bytes** debe ser idéntico.
:::

### Verificar una imagen descargada

Antes de importar una máquina virtual (por ejemplo, la imagen oficial de
Kali Linux para VirtualBox, que se distribuye comprimida en `.7z`), se
comprueba que es exactamente la publicada:

1. Descargar la imagen **y** la huella SHA-256 desde la web oficial con
   HTTPS (en Kali, la página de descargas muestra la huella junto a cada
   imagen; también publica ficheros `SHA256SUMS` firmados con GPG).
2. Calcular la huella del fichero descargado:

   ```bash
   sha256sum kali-linux-AAAA.N-virtualbox-amd64.7z
   ```

   ```powershell
   Get-FileHash .\kali-linux-AAAA.N-virtualbox-amd64.7z -Algorithm SHA256
   ```

3. Comparar **los 64 caracteres** con la huella oficial. Si coinciden, el
   fichero no se ha corrompido ni manipulado; si no, se borra y se vuelve a
   descargar.

Evita importar una máquina **corrupta** (descarga incompleta) o
**manipulada** por un tercero (un espejo comprometido). Para que la
comprobación tenga sentido, la huella debe venir de una fuente distinta y
de confianza: si el atacante controla la web desde la que se obtienen
fichero y huella, puede cambiar las dos. Por eso las distribuciones firman
sus ficheros de huellas.
