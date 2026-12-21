## Criptografía postcuántica

Un **ordenador cuántico** suficientemente grande (con millones de cúbits
físicos estables, algo que hoy no existe) podría ejecutar algoritmos que
rompen parte de la criptografía actual. La comunidad no espera a que exista:
la transición ya ha empezado.

### Los dos algoritmos que importan

| Algoritmo cuántico | Qué hace | A quién afecta | Consecuencia |
|:--|:--|:--|:--|
| **Shor** (1994) | Factoriza enteros y calcula logaritmos discretos en tiempo polinómico | **RSA**, **Diffie-Hellman**, **ECDH/X25519**, **ECDSA**, **Ed25519**: toda la criptografía asimétrica actual | **Rotos**: hay que sustituirlos |
| **Grover** (1996) | Acelera la búsqueda por fuerza bruta de forma cuadrática: 2ⁿ pasos se convierten en unos 2ⁿ⸍² | Cifrado simétrico y hashes | **Debilitados a la mitad** de bits de seguridad |

| Algoritmo | Seguridad clásica | Frente a un ordenador cuántico | ¿Sigue valiendo? |
|:--|:--|:--|:--|
| RSA-3072, X25519, Ed25519 | ~128 bits | Rotos (Shor) | **No** a largo plazo |
| AES-128 | 128 bits | ~64 bits (Grover) | Margen escaso |
| **AES-256** | 256 bits | ~128 bits | **Sí** |
| **SHA-256**, **SHA-3** | 256 bits (preimagen) | ~128 bits | **Sí** |

Por eso la recomendación para lo simétrico es sencilla (usar **AES-256** y
hashes de 256 bits o más) y todo el esfuerzo se concentra en sustituir el
**intercambio de claves** y las **firmas**.

### Recolectar ahora, descifrar después

**Harvest Now, Decrypt Later**: un adversario con recursos puede **grabar
hoy** tráfico cifrado (con TLS, VPN) y guardarlo hasta disponer de un
ordenador cuántico capaz de romper el intercambio de claves. Lo que hoy es
secreto y **debe seguir siéndolo dentro de 10 o 20 años** (secretos de
Estado, historiales clínicos, propiedad intelectual) ya está en riesgo.

Afecta sobre todo al **intercambio de claves**: una firma solo tiene que ser
segura en el momento de verificarla, pero el secreto de una sesión grabada
tiene que resistir mientras importe lo que protege. Por eso el intercambio
de claves ha sido lo primero en migrar.

### Los nuevos estándares

En agosto de 2024, el NIST publicó los primeros estándares postcuánticos,
basados en problemas matemáticos (retículos, hashes) que no se resuelven con
Shor:

| Estándar | Antes llamado | Sustituye a | Tipo |
|:--|:--|:--|:--|
| **ML-KEM** (FIPS 203) | CRYSTALS-**Kyber** | Intercambio de claves (ECDH, X25519) | Encapsulación de claves (KEM) basada en retículos |
| **ML-DSA** (FIPS 204) | CRYSTALS-**Dilithium** | Firmas (RSA, ECDSA, Ed25519) | Firma basada en retículos |
| **SLH-DSA** (FIPS 205) | SPHINCS+ | Firmas | Firma basada solo en hashes (más lenta, muy conservadora) |

Su precio es el **tamaño**: una clave pública ML-KEM-768 ocupa 1.184 bytes
frente a los 32 de X25519, y una firma ML-DSA-65 unos 3.300 bytes frente a
64 de Ed25519.

### Intercambio híbrido: X25519MLKEM768

Como los algoritmos nuevos tienen pocos años de análisis, la transición se
hace en modo **híbrido**: se combinan un algoritmo clásico probado y uno
postcuántico, y el secreto final depende de los dos. Para romperlo, un
atacante tendría que romper **ambos**.

El grupo **X25519MLKEM768** combina X25519 con ML-KEM-768 en TLS 1.3. Ya es
el intercambio por defecto en los navegadores principales y en grandes
servicios, y OpenSSL 3.5 lo negocia por defecto. OpenSSH 10 usa de forma
análoga `mlkem768x25519-sha256`.

```bash
# Con OpenSSL 3.5 o posterior (verificado en un servidor de laboratorio local)
openssl list -kem-algorithms | grep -i ml-kem
openssl s_client -connect 127.0.0.1:8443 -groups X25519MLKEM768 -brief </dev/null
# Negotiated TLS1.3 group: X25519MLKEM768

openssl genpkey -algorithm ML-DSA-65 -out mldsa.key    # clave de firma postcuántica
```

:::precision Versión de OpenSSL
Estas órdenes necesitan **OpenSSL 3.5** o posterior. Debian 12 (bookworm),
la base del laboratorio, trae OpenSSL 3.0, que no incluye ML-KEM ni ML-DSA;
compruébalo con `openssl version`.
:::

### La transición criptográfica

| Paso | Qué implica |
|:--|:--|
| **1. Inventario** | Saber dónde se usa criptografía asimétrica: certificados, VPN, SSH, firmas de código, bibliotecas, dispositivos. Es la misma lógica que un SBOM, aplicada a la criptografía |
| **2. Priorizar** | Primero lo que protege datos de **vida larga** y lo expuesto a la grabación de tráfico (intercambio de claves en TLS y VPN) |
| **3. Agilidad criptográfica** | Diseñar los sistemas para poder **cambiar de algoritmo** sin reescribirlos (configuración, no código fijo) |
| **4. Híbrido primero** | Desplegar X25519MLKEM768 y, cuando estén maduras, firmas ML-DSA en certificados |
| **5. Vigilar plazos** | El NIST ha propuesto declarar obsoletos RSA y las curvas elípticas en 2030 y prohibirlos en 2035 (borrador IR 8547); la UE ha publicado una hoja de ruta coordinada con objetivos similares |

:::avanzado Riesgos de la transición
- Algoritmos jóvenes: pueden aparecer ataques (en 2022 se rompió SIKE, un
  candidato del propio proceso del NIST, con un portátil). De ahí el modo
  híbrido.
- Tamaños mayores: mensajes de saludo que no caben en un paquete y equipos
  de red antiguos que fallan con ellos.
- Errores de implementación y canales laterales en código nuevo.
- Dispositivos de vida larga (IoT, industria) que no se pueden actualizar.
:::
