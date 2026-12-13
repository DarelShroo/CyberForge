## Identificar y evaluar los riesgos penales

El **riesgo penal** es la posibilidad de que en la organización se produzcan
conductas constitutivas de delito por las que la persona jurídica pueda
responder. Se identifica igual que cualquier otro riesgo, pero partiendo del
**catálogo de delitos** del Código Penal y de la **actividad de cada área**.

### Por áreas y procesos

Para tener una visión completa hay que **evaluar cada proceso de negocio por
separado**: qué hace cada área, con quién se relaciona y qué delitos podría
cometer en su actividad diaria.

En un operador de telecomunicaciones como ACME:

| Área | Delito posible | Cómo podría ocurrir |
|:--|:--|:--|
| Operaciones de red | **Revelación de secretos** (197) | Escuchas o acceso a comunicaciones de clientes sin orden judicial, como en el caso del competidor |
| Comercial | **Estafa** (248) | Facturar servicios no contratados o tarifas engañosas |
| Comercial internacional | **Corrupción en transacciones internacionales** (286 ter) | Pagos a funcionarios extranjeros para obtener licencias en alguno de los 32 países |
| Licitaciones públicas | **Cohecho** (427 bis), **tráfico de influencias** (430) | Regalos a quien decide la adjudicación de las embajadas |
| Compras | **Corrupción en los negocios** (286 bis) | Comisiones de proveedores a un comprador |
| Sistemas | **Propiedad intelectual** (270) | Software sin licencia en la red corporativa |
| Sistemas | **Daños informáticos** (264) | Un empleado borra o sabotea sistemas de un competidor |
| Marketing | **Descubrimiento de secretos de empresa** (278) | Usar la base de clientes que un comercial trae de la competencia |
| Finanzas | **Delito fiscal** (305), **blanqueo** (301) | Ocultación de ingresos, cobros de origen dudoso |
| Espectro radioeléctrico | Infracción muy grave de la Ley General de Telecomunicaciones | Emitir fuera de las frecuencias adjudicadas: no es un delito, pero puede costar la licencia |

### Delitos informáticos más habituales

Los sistemas de TI no solo sirven para cometer «delitos informáticos»: con
ellos también se cometen estafas, fraudes y delitos contra la propiedad
intelectual.

| Situación | Delito |
|:--|:--|
| Acceder a los datos de una empresa para obtener información confidencial | **Contra la intimidad y acceso ilegal** (197, 197 bis); si son secretos de empresa, también el 278 |
| Instalar una copia no autorizada de Windows | **Contra la propiedad intelectual** (270) |
| Correo que suplanta al CEO para que se pague a un proveedor falso (fraude del CEO) | **Estafa** (248) |
| *Ransomware* que cifra todos los equipos | **Daños informáticos** (264); si se pide rescate, también **extorsión** (243) |
| Ataque de denegación de servicio | **Daños informáticos**: obstaculizar sistemas (264 bis) |
| Crear o distribuir herramientas para delinquir | Art. 197 ter / 264 ter |

### La matriz de riesgo penal

El material usa las tablas de la **World Compliance Association**:
probabilidad e impacto con **escalas de 1 a 4**, así que el riesgo
(**probabilidad × impacto**) va de **1 a 16** y se clasifica así:

| Valor | Nivel | Tratamiento de referencia |
|:--:|:--|:--|
| 1-4 | **Trivial (T)** | Aceptar y vigilar |
| 5-8 | **Tolerable (TO)** | Aceptar con controles existentes; mejorar si es barato |
| 9-11 | **Moderado (M)** | Mitigar en un plazo definido |
| 12-14 | **Importante (I)** | Mitigar con prioridad; no iniciar actividades nuevas hasta reducirlo |
| 15-16 | **Intolerable (IN)** | Evitar o eliminar: no se puede seguir así |

Un ejemplo del material: ACME se plantea usar 2 MHz de espectro **que no ha
adquirido** porque nadie los usa. La auditoría es anual y la sanción podría
ser la **retirada de la licencia**. Es un riesgo intolerable para la
continuidad del negocio, así que la decisión es **eliminarlo**: emitir solo en
las frecuencias adquiridas. «Mitigarlo» usando solo 1 MHz sigue siendo
ilegal.

Matriz de riesgo penal de ejemplo para ACME:

| Delito | Área | P (1-4) | I (1-4) | Riesgo | Nivel |
|:--|:--|:--:|:--:|:--:|:--|
| Revelación de secretos (escuchas) | Operaciones de red | 2 | 4 | 8 | Tolerable, pero se revisa: el impacto es máximo |
| Corrupción internacional | Comercial internacional | 3 | 4 | 12 | Importante |
| Cohecho en licitaciones | Sector público | 2 | 4 | 8 | Tolerable |
| Estafa a clientes | Comercial | 2 | 3 | 6 | Tolerable |
| Software sin licencia | Sistemas | 3 | 2 | 6 | Tolerable |
| Delito fiscal | Finanzas | 1 | 4 | 4 | Trivial |
| Blanqueo de capitales | Finanzas | 2 | 4 | 8 | Tolerable |

Cuando el impacto es máximo (penas de disolución o inhabilitación), conviene
**revisar los riesgos tolerables** aunque la fórmula no los sitúe arriba. La
matriz ayuda a decidir, pero no sustituye al criterio.

### Medidas que reducen el riesgo penal

La UNE 19601 agrupa los controles en **financieros** y **no financieros**.
Algunos ejemplos:
- un sistema de gestión de compliance penal y su política;
- **diligencia debida** con terceros;
- incentivos y **medidas disciplinarias**;
- formación, comunicación y concienciación;
- **canal de denuncias**;
- auditorías internas y externas;
- delimitación de puestos y funciones;
- **segregación de funciones**;
- aprobación de transacciones por varias personas (doble firma,
  mancomunidad).
