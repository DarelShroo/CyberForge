## Por dónde se escapa el peligro

Una máquina virtual aísla mucho, pero no del todo. Cada comodidad que une
la VM con el anfitrión es también un **canal** por el que algo puede
cruzar.

| Canal | Qué puede pasar | Control |
|:--|:--|:--|
| **Modo de red puente** | La diana vulnerable queda expuesta a toda la LAN, y la LAN a ella | Diana solo en solo-anfitrión o red interna |
| **Enrutamiento accidental** | El anfitrión reenvía paquetes entre la red del laboratorio y la real: la diana «sale» a Internet | Reenvío IP del anfitrión desactivado; ICS desactivado en Windows |
| **Sniffing en capa 2** | Una VM comprometida en modo promiscuo captura el tráfico de las demás | Promiscuo solo donde haga falta |
| **Carpetas compartidas** | Un malware cifra o borra ficheros del anfitrión, o deja en ellas un ejecutable | Sin carpetas en la diana; en Kali, solo lectura |
| **Portapapeles y arrastrar y soltar** | Se pega o se arrastra por error un fichero o un comando malicioso al anfitrión | Desactivados |
| **USB** | La VM toma un dispositivo USB del anfitrión (un pendrive, una llave de seguridad) | Controladores USB desactivados en la diana |
| **Controladores gráficos y aceleración 3D** | Superficie de ataque del hipervisor: varios escapes de VM se han encontrado en dispositivos emulados como estos | Aceleración 3D desactivada en las dianas |
| **Escape de VM** | Un fallo del hipervisor permite ejecutar código en el anfitrión | VirtualBox actualizado; nada de valor en el anfitrión de pruebas |

:::fundamental El principio
Una diana vulnerable debe poder hablar **solo** con las máquinas que la
atacan, y nada más. Todo lo demás —LAN, Internet, ficheros, portapapeles,
USB— está cerrado **por defecto**, y abrir algo exige un motivo.
:::

### Un caso para entender el riesgo

Un alumno monta Metasploitable en **modo puente** «para no complicarse».
Sin saberlo, en la red del aula hay otro alumno practicando con un escáner
automático. La máquina vulnerable aparece en su escaneo, es comprometida y
empieza a escanear a su vez la red. El alumno no ha atacado a nadie, pero
ha puesto en la red una máquina que cualquiera puede usar como
plataforma. Con la diana en solo-anfitrión, nada de esto habría ocurrido.
