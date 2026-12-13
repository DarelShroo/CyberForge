## Políticas de securización

### Política frente a buena práctica

| | Buena práctica | Política |
|:--|:--|:--|
| Obligatoriedad | **Recomendación** | **Obligatoria** dentro de la organización |
| Incumplimiento | Sin consecuencias formales | Puede dar lugar a amonestación o sanción |
| Ejemplo | «Se recomienda bloquear la sesión al ausentarse» | «La sesión se bloqueará al ausentarse; su incumplimiento se considera falta leve» |

Las políticas se aplican sobre **procesos, personas y tecnologías**, y deben
estar **equilibradas**: alineadas con el negocio y con la usabilidad. Una
política tan restrictiva que impida trabajar acaba siendo ignorada: la
ciberseguridad apoya al negocio, no al revés.

### Organizativas y técnicas

- **Organizativas**: regulan el **comportamiento** de las personas en lo que
  no puede imponerse con tecnología. «Está prohibido compartir contraseñas»,
  «la documentación en papel se destruye en la trituradora».
- **Técnicas**: se **automatizan** mediante configuración. «La contraseña
  caduca cada 90 días y tiene al menos 12 caracteres» se impone con una
  directiva del servidor (lo practicarás en BRS04).

| Organizativas | Técnicas |
|:--|:--|
| Continuidad del negocio | Auditoría de sistemas (periódica: la de hace un año ya no refleja la realidad) |
| Cumplimiento legal (RGPD, LOPDGDD) | Antimalware (individual o centralizado) |
| Relación con proveedores | Dispositivos móviles y equipos corporativos (directivas) |
| Concienciación y formación (el «cortafuegos humano») | Control de acceso (roles y permisos; Zero Trust) |
| Uso del correo electrónico | Copias de seguridad (integrada en la continuidad del negocio) |
| Uso de dispositivos corporativos | Gestión de *logs* (monitorización y análisis) |
| Uso de contraseñas (no compartir, no apuntar) | Respuesta a incidentes (plan de acción y escalado) |
| Protección del puesto de trabajo (bloqueo, mesa limpia) | Actualizaciones (despliegue planificado de parches) |
| | Borrado seguro (por necesidad o fin del plazo legal de retención) |
| | Teletrabajo (VPN, 2FA…) |

Hay tantas políticas como necesidades; se **priorizan** según lo que se quiere
proteger. INCIBE publica un conjunto de políticas generalistas para pymes que
sirven como plantilla.

### Ejemplo de redacción

```
POLÍTICA DE COPIAS DE SEGURIDAD — Venus SA                       v1.0
Objetivo     Garantizar la recuperación de la agenda, historiales y nóminas.
Alcance      Servidor de la aplicación de gestión y PC de recepción.
Responsable  Responsable de TI (proveedor externo con contrato y SLA).
Norma        Copia diaria incremental y semanal completa; una copia cifrada
             fuera de las instalaciones y otra desconectada (regla 3-2-1).
Verificación Prueba de restauración mensual documentada.
Indicadores  % de copias correctas; tiempo de restauración de la prueba.
Incumplim.   Se notifica a dirección en 24 h.
Aprobada por Dirección, 15/01/2026. Revisión anual.
```
