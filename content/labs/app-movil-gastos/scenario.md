**Julián** ya ha empezado el proyecto de la **app corporativa de gastos** que los empleados usarán en el móvil para fotografiar tickets y enviarlos a la empresa. Antes de publicarla en las tiendas oficiales quiere revisarla con el estándar **OWASP MASVS** y la guía de pruebas **MASTG**: si la tienda detecta un problema, la rechazará o la retirará.

En `/root/LEEME.txt` está todo lo que tienes:

| Qué | Dónde |
|:--|:--|
| Proyecto Android (manifiesto y configuración de red) | `/root/app/fuente/app/src/main/` |
| APK oficial y huella del certificado de la empresa | `/root/app/` |
| APK que circula por una tienda no oficial | `/root/descargas/gastos-1.4-mod.apk` |
| Datos de la app copiados de un móvil | `/root/copia-dispositivo/` |
| API de la empresa y validación de compras | `127.0.0.1:8081` (HTTP), `127.0.0.1:8443` (HTTPS), `/opt/lab/gastos/compras.py` |

Aquí no hay un móvil ni un emulador: trabajarás con los **ficheros** que analizan las herramientas de MASTG (un APK es un ZIP; el manifiesto ya está decodificado, como lo deja apktool) y con `gastos-sincronizar`, que hace las mismas peticiones que la app. Las comprobaciones sacan los valores esperados de los propios ficheros, que cambian cada vez que reinicias el laboratorio.

Tus respuestas van en `/root/informe/`. Analiza solo aplicaciones tuyas o que tengas permiso para auditar.
