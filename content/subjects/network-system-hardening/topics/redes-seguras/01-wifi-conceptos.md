## Redes inalámbricas: conceptos básicos

En una red cableada hay que conectarse físicamente a una toma. En una red
**inalámbrica** el medio es el aire: cualquiera dentro del alcance puede
**escuchar** el tráfico o intentar **conectarse**. Por eso el cifrado y el
control de acceso son imprescindibles.

### Cobertura, bandas y canales

- **Alcance**: unos 20 m en interiores y cientos de metros al aire libre; una
  antena direccional amplía mucho la distancia (también la de un atacante).
- **Potencia** (mW/dBm): a más potencia, más alcance. Ajustarla para no
  regalar cobertura fuera del edificio es una medida de seguridad.
- **Bandas**: **2,4 GHz** (más alcance, menos velocidad, muy saturada),
  **5 GHz** (menos alcance, más velocidad) y **6 GHz** (Wi-Fi 6E/7).
- **Canales**: en 2,4 GHz, los canales **1 a 13** en Europa (14 solo en
  Japón), de los que solo 1, 6 y 11 no se solapan; en 5 GHz hay decenas
  (36-165). El canal se elige para evitar interferencias.

> **Corrección del material (pág. 4).** Se dice que los canales «pueden ir
> del 1 al 17». En 2,4 GHz van del 1 al 13 en Europa (14 en Japón); en 5 y
> 6 GHz la numeración es otra y mucho más amplia.

### Identificadores y arquitecturas

| Término | Significado |
|:--|:--|
| **SSID** | Nombre de la red. Los AP lo anuncian en las *beacons* |
| **SSID oculto** | El AP no lo anuncia, pero **aparece en las tramas de los clientes**: no es una medida de seguridad |
| **BSS** / **BSSID** | Un AP con sus clientes / la MAC de ese AP |
| **ESS** / **ESSID** | Varios AP que forman **una misma red** (mismo SSID) por la que el cliente se desplaza (*roaming*): campus, aeropuertos |

Modos: **infraestructura** (los clientes se conectan a un AP; lo habitual) y
**ad hoc** (los equipos se conectan entre sí, sin AP).

> **Nota.** El material describe el ESSID como «varios puntos de acceso con
> diferentes SSID». En un ESS todos los AP comparten el **mismo** SSID (el
> ESSID); lo que cambia es el BSSID de cada AP.

### Tramas 802.11

| Tipo | Ejemplos | Interés para la auditoría |
|:--|:--|:--|
| **Gestión** | *Beacon*, *Probe Request/Response*, *Association*, *Authentication*, *Deauthentication* | Revelan SSID, cifrado, canal, MAC y fabricante. Sin protección (PMF), las *deauth* se pueden falsificar |
| **Control** | RTS, CTS, ACK | Regulan el acceso al medio |
| **Datos** | Tráfico de los usuarios | Cifrados si la red usa WPA2/WPA3 |

Un auditor (y un atacante) empieza por las *beacons* y los *probes* para
inventariar redes y clientes.

> **Error de maquetación del material (pág. 7).** Tras las tramas aparece un
> párrafo sobre la RFC 3227 (recogida de evidencias) que pertenece a la
> asignatura de Análisis forense, no a esta unidad.
