# 04. Modelo de Dominio

## Propósito

Definir las entidades, relaciones, estados e invariantes que sostienen el producto. Este documento es la referencia central del negocio.

## Entidades principales

| Entidad | Descripción |
| --- | --- |
| `User` | Identidad base del sistema. Puede representar cliente, profesional o usuario interno. |
| `ClientProfile` | Datos funcionales del cliente. |
| `ProfessionalProfile` | Perfil público y operativo del profesional. |
| `VerificationCase` | Estado documental, fiscal y operativo del profesional. |
| `ServiceCategory` | Categorías de servicio disponibles. |
| `CoverageArea` | Zonas o radios donde el profesional presta servicio. |
| `AvailabilityRule` | Reglas recurrentes de agenda semanal. |
| `AvailabilityException` | Bloqueos, ausencias y ajustes puntuales de agenda. |
| `ServiceRequest` | Necesidad creada por el cliente. |
| `Quote` | Presupuesto formal emitido por el profesional. |
| `Booking` | Propuesta y confirmación de fecha y hora. |
| `Conversation` | Canal de chat asociado a una solicitud aceptada. |
| `Message` | Mensajes y adjuntos dentro de una conversación. |
| `Payment` | Registro del cobro, autorización, captura, refund o ajuste. |
| `Invoice` | Documento fiscal del servicio o de la comisión. |
| `Commission` | Importe y reglas de comisión aplicadas al servicio. |
| `Membership` | Suscripción del profesional a un plan de visibilidad. |
| `Review` | Valoración posterior del cliente. |
| `Payout` | Liquidación al profesional. |

## Relaciones clave

- un `User` puede tener un `ClientProfile` o un `ProfessionalProfile`
- un `ProfessionalProfile` tiene exactamente un estado operativo de verificación vigente
- un `ProfessionalProfile` puede cubrir varias `CoverageArea`
- un `ProfessionalProfile` define reglas de `AvailabilityRule` y excepciones de `AvailabilityException`
- un `ServiceRequest` pertenece a un cliente y se asigna a un profesional concreto cuando es aceptado
- una solicitud aceptada habilita una `Conversation`
- una solicitud puede tener varios `Quote` históricos, pero solo uno vigente para aprobación
- un `Booking` representa el horario propuesto o aprobado para ejecutar el servicio
- un `Payment` se relaciona con la solicitud y puede desencadenar `Invoice`, `Commission` y `Payout`

## Estado principal del servicio

```mermaid
stateDiagram-v2
    [*] --> draft
    draft --> requested
    requested --> accepted
    requested --> rejected
    requested --> expired
    accepted --> quoted
    accepted --> cancelled
    quoted --> approved
    quoted --> expired
    approved --> payment_authorized
    payment_authorized --> scheduled
    scheduled --> in_progress
    in_progress --> completed
    completed --> invoiced
    invoiced --> payout_pending
    payout_pending --> paid_out
    paid_out --> closed
    accepted --> disputed
    quoted --> disputed
    approved --> disputed
    payment_authorized --> disputed
    scheduled --> disputed
    in_progress --> disputed
    completed --> disputed
    invoiced --> disputed
```

## Estado económico

### Payment

- `pending`
- `authorized`
- `captured`
- `partially_refunded`
- `refunded`
- `failed`
- `cancelled`

### Invoice

- `draft`
- `generated`
- `issued`
- `voided`
- `failed`

### Payout

- `pending`
- `scheduled`
- `processing`
- `paid`
- `failed`
- `on_hold`

## Invariantes de negocio

- un profesional no puede ser visible si `VerificationCase` no está aprobado
- un profesional no puede recibir solicitudes si no tiene `Membership` activa
- el chat solo existe para solicitudes aceptadas
- un presupuesto no puede aprobarse si la solicitud no fue aceptada
- una reserva no puede confirmarse fuera de disponibilidad válida
- no puede existir captura de pago duplicada para la misma operación lógica
- no puede emitirse payout antes de que el servicio y la documentación estén en estado válido
- la factura del servicio y la factura de comisión deben quedar relacionadas con la misma solicitud

## Reglas de consistencia

- los cambios críticos de estado deben ser explícitos y auditables
- la lógica de transición debe vivir en el dominio o en casos de uso del backend, no en la UI
- los IDs externos de proveedores deben persistirse con trazabilidad suficiente para conciliación
