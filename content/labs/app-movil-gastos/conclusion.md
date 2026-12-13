Has revisado la app como lo pide MASVS, de lo que se instala a lo que se guarda, se envía y se cobra:

- **Permisos** (MASVS-PLATFORM): la app pide solo lo que necesita. En Android los permisos peligrosos se conceden en tiempo de ejecución y el usuario puede retirarlos; en iOS cada acceso requiere un *entitlement* firmado y el consentimiento del usuario. Una actividad exportada sin protección es una puerta para cualquier otra app.
- **Secretos en el binario** (MASVS-CODE/RESILIENCE): todo lo que va dentro del APK se puede extraer con `unzip` y `strings`. La ofuscación (ProGuard/R8) lo hace más lento, no imposible: los secretos se quedan en el servidor.
- **Firma**: el certificado identifica al desarrollador. Un APK con un fichero cambiado y firmado por otro es un APK manipulado, aunque tenga el mismo nombre y versión. Por eso se instala solo desde la tienda oficial.
- **Almacenamiento** (MASVS-STORAGE): las SharedPreferences y las bases de datos de la app no se cifran por defecto. No se guarda la contraseña, sino un token revocable, protegido con Android Keystore o iOS Keychain. Con `allowBackup="false"` esos datos tampoco salen en las copias.
- **Red** (MASVS-NETWORK): con tcpdump se ve que el HTTP expone la contraseña y el HTTPS no. La app debe prohibir el tráfico en claro y, para datos sensibles, puede fijar el certificado del servidor (*pinning*).
- **Compras integradas**: la app no decide si se ha pagado. El servidor verifica la firma de la tienda (en la realidad, la JWS de Apple o la API de Google Play), el paquete, el producto, el estado, el usuario y que el pedido no se ha canjeado antes.

En la empresa, un MDM gestiona los dispositivos corporativos y un CASB da visibilidad y control sobre los datos que van a la nube. En un entorno BYOD lo habitual es separar el perfil de trabajo del personal para poder borrar solo los datos de la empresa cuando alguien se va.
