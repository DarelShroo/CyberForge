## Resumen

- El móvil concentra datos de gran valor y es objetivo prioritario (apps
  maliciosas, software espía como Pegasus).
- Cada app se ejecuta en un **sandbox**: en Android con su **propio usuario**
  y SELinux; en iOS con el usuario **`mobile`** y un directorio contenedor
  único por app.
- **Permisos**: Android declara en el manifiesto; los **normales** se
  conceden al instalar y los **peligrosos** en **tiempo de ejecución**. iOS
  usa **entitlements firmados** y pide permiso la primera vez que se usa cada
  función. Mínimo privilegio: solo lo que la app necesita, sin componentes
  exportados de más.
- **Firma**: toda app va firmada por su desarrollador; garantiza integridad y
  origen, y que las actualizaciones vienen del mismo certificado. Un APK
  modificado puede estar firmado… por otro: hay que comprobar **quién**
  firma.
- **Almacenamiento**: cifrado del dispositivo (simétrico, con claves
  protegidas por hardware y el código del usuario); secretos en **Keystore**
  (Android) o **Keychain** (iOS); nada sensible en SharedPreferences, SQLite
  en claro, registros ni copias. No se guarda la contraseña sino un token
  revocable. Siempre con el RGPD presente.
- **Compras integradas**: la tienda protege el pago (confirmación expresa,
  canal cifrado); el servidor de la app **valida el comprobante** con la
  tienda (firma, paquete, producto, estado, usuario, un solo uso).
- **Análisis**: todo lo que va en el binario se puede leer (apktool, jadx,
  strings); el tráfico se audita con tcpdump/Wireshark o un proxy. Las
  defensas anti-ingeniería inversa (root/jailbreak, ofuscación,
  antidepuración, detección de Frida) solo encarecen el ataque.
- **OWASP MAS**: **MASVS** dice qué cumplir y **MASTG** cómo probarlo.
- **CASB**: visibilidad, cumplimiento, seguridad de datos y protección frente
  a amenazas en la nube; modos API, proxy directo (con agente) y proxy
  inverso; UEBA. **MDM** gestiona el dispositivo. En **BYOD** se separa lo
  personal de lo corporativo (perfil de trabajo, MAM) para poder revocar el
  acceso y hacer un borrado selectivo.
