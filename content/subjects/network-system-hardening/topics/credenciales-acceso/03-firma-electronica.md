## Firma electrónica

La **firma electrónica** es el conjunto de datos electrónicos asociados a un
documento que **identifican al firmante** y permiten detectar cualquier cambio
posterior (**integridad**). Tiene **validez legal**.

### Cómo funciona la firma digital

1. Se calcula el ***hash*** del documento (p. ej. SHA-256).
2. Se **firma ese *hash* con la clave privada** del firmante.
3. Quien la verifica recalcula el *hash* y comprueba la firma con la **clave
   pública** del certificado del firmante, y valida ese certificado (cadena,
   fechas, revocación).

Aporta **autenticidad**, **integridad** y **no repudio**: el firmante no puede
negar haber firmado, porque solo él tiene la clave privada.

```bash
openssl dgst -sha256 -sign clave.key -out doc.sig documento.pdf
openssl dgst -sha256 -verify <(openssl x509 -in cert.pem -pubkey -noout) -signature doc.sig documento.pdf
```

### Marco legal: eIDAS

En la UE la regula el **Reglamento eIDAS** (UE) 910/2014, reformado por el
**Reglamento (UE) 2024/1183** («eIDAS 2», que introduce la cartera europea de
identidad digital). Distingue tres niveles:

| Nivel | Requisitos | Ejemplo |
|:--|:--|:--|
| **Simple** | Datos que identifican al firmante | Aceptar con usuario y contraseña, firma escaneada |
| **Avanzada** | Vinculada solo al firmante, bajo su control exclusivo y detecta cambios | Certificado software (FNMT) |
| **Cualificada** | Avanzada + **certificado cualificado** + dispositivo cualificado de creación de firma | **DNIe**, tarjeta criptográfica |

Solo la **cualificada** equivale por ley a la firma manuscrita en toda la UE.
En España el **DNIe** incluye certificados de autenticación y de firma cuya
clave privada no puede extraerse del chip.

### En la práctica

En la banca móvil se «firma» una operación con una clave, la huella o una
clave criptográfica del dispositivo. La biometría **no viaja al banco**: la
huella desbloquea en el móvil una clave guardada de forma segura, y es esa
clave (o la firma que produce) lo que se envía. El uso de la firma electrónica
se disparó con la pandemia de COVID-19 por la falta de atención presencial.
