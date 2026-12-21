## Firma digital

Una firma digital demuestra **quién** ha firmado un documento y que **no ha
cambiado** desde entonces. No es una imagen de una firma manuscrita: es un
valor calculado con la **clave privada** del firmante sobre el **hash** del
documento.

<figure class="diagram"><svg viewBox="0 0 640 250" role="img" aria-labelledby="fd-t fd-d"><title id="fd-t">Firma y verificación</title><desc id="fd-d">Arriba, el firmante calcula el hash del documento y lo firma con su clave privada. Abajo, el verificador calcula el hash del documento recibido y comprueba la firma con la clave pública; si coinciden, la firma es válida.</desc><text x="10" y="22" class="t-title">Firmar (Ana)</text><rect class="box" x="10" y="34" width="120" height="40" rx="6"/><text x="70" y="59" text-anchor="middle">Documento</text><line class="line" x1="130" y1="54" x2="180" y2="54"/><rect class="box" x="180" y="34" width="110" height="40" rx="6"/><text x="235" y="59" text-anchor="middle">Hash</text><line class="line" x1="290" y1="54" x2="340" y2="54"/><rect class="box-warn" x="340" y="34" width="150" height="40" rx="6"/><text x="415" y="52" text-anchor="middle" class="t-small">firmar con la</text><text x="415" y="66" text-anchor="middle" class="t-small">clave PRIVADA de Ana</text><line class="line" x1="490" y1="54" x2="530" y2="54"/><rect class="box-accent" x="530" y="34" width="100" height="40" rx="6"/><text x="580" y="59" text-anchor="middle">Firma</text><text x="10" y="140" class="t-title">Verificar (cualquiera)</text><rect class="box" x="10" y="152" width="120" height="40" rx="6"/><text x="70" y="177" text-anchor="middle">Documento</text><line class="line" x1="130" y1="172" x2="180" y2="172"/><rect class="box" x="180" y="152" width="110" height="40" rx="6"/><text x="235" y="177" text-anchor="middle">Hash</text><line class="line" x1="290" y1="172" x2="340" y2="172"/><rect class="box-info" x="340" y="152" width="150" height="40" rx="6"/><text x="415" y="170" text-anchor="middle" class="t-small">comprobar con la</text><text x="415" y="184" text-anchor="middle" class="t-small">clave PÚBLICA de Ana</text><line class="line-accent" x1="580" y1="74" x2="580" y2="152"/><line class="line-accent" x1="580" y1="172" x2="490" y2="172"/><text x="585" y="120" class="t-small">firma</text><text x="415" y="225" text-anchor="middle" class="t-accent">¿coinciden? → firma válida</text></svg><figcaption>Se firma el hash, no el documento entero: es más rápido y la firma mide siempre lo mismo.</figcaption></figure>

### Qué garantiza

| Garantía | Por qué |
|:--|:--|
| **Integridad** | Si cambia un solo carácter, cambia el hash (efecto avalancha) y la verificación falla |
| **Autenticidad** | Solo quien tiene la clave privada pudo producir una firma que se verifica con la pública correspondiente |
| **No repudio** | El firmante no puede negar haber firmado, porque nadie más tiene su clave privada |

La firma **no** da confidencialidad: el documento sigue legible. Si además
debe ser secreto, se cifra aparte.

:::precision ¿De quién es esta clave pública?
La verificación demuestra que firmó **el dueño de esa clave pública**. Falta
saber que esa clave pertenece de verdad a Ana: de eso se encargan los
**certificados** y las autoridades de certificación, que se estudian en
[PKI y TLS](#/asignaturas/foundations/temas/pki-tls). Y el no repudio solo
se sostiene si la clave privada está bien protegida (en una tarjeta, un DNIe
o un módulo seguro): si cualquiera pudo copiarla, el firmante puede alegar
que no fue él.
:::

### Ejemplo práctico: firmar y verificar con OpenSSL

```bash
# 1. Ana crea su par de claves Ed25519 y publica la pública
openssl genpkey -algorithm ed25519 -out privada.pem
openssl pkey -in privada.pem -pubout -out publica.pem

# 2. Ana firma el contrato
openssl pkeyutl -sign -inkey privada.pem -rawin -in contrato.txt -out contrato.sig

# 3. Luis, que tiene publica.pem, contrato.txt y contrato.sig, verifica
openssl pkeyutl -verify -pubin -inkey publica.pem -rawin -in contrato.txt -sigfile contrato.sig
# Signature Verified Successfully
```

Si alguien cambia el importe del contrato (de 1.000 a 9.000 €) y se vuelve a
verificar con la misma firma:

```text
Signature Verification Failure
```

Con RSA, la orden habitual calcula explícitamente el hash SHA-256 y lo
firma:

```bash
openssl dgst -sha256 -sign rsa_privada.pem -out contrato.sig contrato.txt
openssl dgst -sha256 -verify rsa_publica.pem -signature contrato.sig contrato.txt
# Verified OK
```

:::ampliacion Firmas en el día a día
- **Firma electrónica de documentos** con certificado (DNIe, certificado de
  la FNMT): en España se usa en la administración electrónica; los PDF
  firmados incluyen el certificado del firmante.
- **Firma de código**: los sistemas operativos comprueban la firma de los
  programas y controladores antes de ejecutarlos.
- **Firma de *commits*** en Git y de paquetes en las distribuciones Linux.
- **Firmas con claves SSH**: `ssh-keygen -Y sign` y `ssh-keygen -Y verify`
  permiten firmar ficheros con la misma clave Ed25519 de SSH.
:::
