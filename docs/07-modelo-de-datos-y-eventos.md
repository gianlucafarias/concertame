# 07. Modelo de Datos y Eventos

## Propósito

Definir cómo persiste y circula la información crítica de ConcertaMe sin perder coherencia operativa.

## Principios

- la base relacional es la fuente de verdad
- el modelo debe favorecer trazabilidad antes que atajos de conveniencia
- cada agregado debe tener ownership claro
- los side effects externos se disparan mediante eventos y jobs, no desde la UI

## Agregados principales

| Agregado | Datos principales |
| --- | --- |
| `users` | identidad, rol, estado, métodos de autenticación |
| `client_profiles` | nombre visible, preferencias, ubicación principal |
| `professional_profiles` | bio, especialidades, tarifas orientativas, métricas públicas |
| `verification_cases` | documentos, estado, motivo, revisor, timestamps |
| `coverage_areas` | zona, barrio, radio, geografía indexable |
| `availability_rules` | día, hora de inicio, hora de fin, capacidad |
| `availability_exceptions` | bloqueos, vacaciones, ajustes puntuales |
| `service_requests` | necesidad, urgencia, zona, estado, referencias a cliente y profesional |
| `quotes` | importe, alcance, vigencia, estado |
| `bookings` | franja propuesta, franja confirmada, estado |
| `conversations` | participantes, estado, referencia a solicitud |
| `messages` | remitente, tipo, contenido, adjuntos, marcas temporales |
| `payments` | tipo de operación, monto, moneda, estado, proveedor externo |
| `invoices` | tipo, emisor, receptor, numeración, total, estado |
| `commissions` | regla aplicada, porcentaje o fijo, importe calculado |
| `memberships` | plan, vigencia, estado de cobro |
| `reviews` | puntuación, comentario, moderación |
| `payouts` | importe, destinatario, estado, referencia externa |
| `audit_log` | actor, acción, entidad, before, after, motivo |

## Índices críticos

| Tabla | Índice recomendado | Motivo |
| --- | --- | --- |
| `professional_profiles` | `status`, `rating`, `response_score` | ranking base y elegibilidad |
| `coverage_areas` | geoespacial | búsqueda por zona o radio |
| `availability_rules` | `professional_id`, `weekday` | lectura rápida de agenda semanal |
| `availability_exceptions` | `professional_id`, `date` | bloqueos y ajustes por día |
| `service_requests` | `client_id`, `professional_id`, `status`, `created_at` | seguimiento operativo |
| `quotes` | `service_request_id`, `status`, `expires_at` | presupuesto vigente |
| `bookings` | `professional_id`, `start_at`, `end_at`, `status` | prevención de conflictos |
| `payments` | `provider`, `provider_reference`, `idempotency_key` | conciliación y duplicados |
| `invoices` | `issuer_id`, `document_number` | control fiscal |
| `payouts` | `professional_id`, `status`, `scheduled_at` | liquidaciones |
| `messages` | `conversation_id`, `created_at` | chat ordenado |
| `audit_log` | `entity_type`, `entity_id`, `created_at` | reconstrucción de incidentes |

## Eventos de dominio

### Identidad y verificación

- `user.registered`
- `professional.profile_completed`
- `verification.submitted`
- `verification.approved`
- `verification.rejected`
- `membership.activated`
- `membership.suspended`

### Solicitud y agenda

- `service_request.created`
- `service_request.accepted`
- `service_request.rejected`
- `service_request.expired`
- `booking.proposed`
- `booking.confirmed`
- `booking.cancelled`

### Presupuesto y comunicación

- `quote.created`
- `quote.approved`
- `quote.rejected`
- `conversation.opened`
- `message.sent`

### Cobro y documentos

- `payment.authorized`
- `payment.captured`
- `payment.failed`
- `payment.refunded`
- `invoice.generated`
- `invoice.issued`
- `commission.calculated`
- `payout.scheduled`
- `payout.paid`

### Cierre y calidad

- `service.completed`
- `review.created`
- `dispute.opened`
- `dispute.resolved`

## Outbox y jobs

Todo evento que deba producir un side effect fuera de la transacción principal debe quedar en un outbox persistido y ser procesado por workers.

Jobs mínimos:

- envío de email, push y SMS
- apertura de conversación
- expiración de presupuestos
- recordatorios de agenda
- conciliación de pagos y payouts
- emisión y reintento de facturas
- recalculo de métricas públicas
- detección de perfiles inactivos o incompletos

## Webhooks

Las integraciones externas deben entrar por endpoints dedicados y seguir estas reglas:

- validación de firma o autenticidad
- persistencia del payload bruto cuando corresponda
- idempotencia por `event_id` externo
- respuesta rápida y procesamiento diferido cuando sea posible
- trazabilidad en `audit_log` y logs técnicos

## Reglas de modelado

- los valores monetarios se almacenan como enteros en la unidad mínima de moneda
- cada operación económica debe tener idempotency key
- los documentos cargados no se almacenan en la base, solo metadatos y referencias seguras
- las eliminaciones deben ser lógicas cuando exista valor legal, contable o de soporte

## Búsqueda y ranking

En v1 el ranking debe resolverse con datos internos y reglas explícitas. No se añade un motor de búsqueda dedicado salvo evidencia de necesidad real.
