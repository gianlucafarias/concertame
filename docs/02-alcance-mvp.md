# 02. Alcance MVP

## Objetivo de v1

Validar que ConcertaMe puede captar demanda en Barcelona, activar oferta de profesionales verificados y convertir solicitudes en servicios completados con trazabilidad operativa y económica.

## Incluido en v1

### Cliente

- registro y login con email y proveedores sociales prioritarios
- exploración de profesionales por categoría, urgencia y zona
- mapa y lista con filtros de relevancia, valoración, disponibilidad y precio orientativo
- perfil profesional con bio, especialidades, reseñas, agenda y botón de solicitud
- creación de solicitud
- chat tras aceptación
- aprobación de presupuesto
- autorización o seña de pago
- seguimiento del estado del servicio
- reseñas al cierre

### Profesional

- onboarding con verificación manual
- configuración de perfil, especialidades, zonas y tarifas orientativas
- agenda nativa semanal
- recepción y gestión de solicitudes
- chat con clientes
- emisión asistida de factura del servicio
- gestión de membresía

### Operaciones

- panel de administración
- verificación documental y fiscal
- revisión de incidencias
- control de pagos, refunds y disputas
- soporte operativo

### Plataforma

- API central
- workers para tareas asíncronas
- trazabilidad de cambios de estado
- logs, métricas y alertas básicas

## Fuera de alcance en v1

- expansión multi-ciudad
- múltiples idiomas desde el día uno
- booking instantáneo para todas las categorías
- sincronización con Google Calendar o Apple Calendar
- tracking en tiempo real permanente
- broadcast masivo de solicitudes a múltiples profesionales
- asignación automática compleja con ML
- programas avanzados de referidos
- promociones dinámicas complejas
- ERP contable completo para profesionales

## Superficies del producto

| Superficie | Objetivo en v1 |
| --- | --- |
| Mobile cliente | Flujo principal de descubrimiento, solicitud, chat y pago. |
| Web pública | SEO, categorías, perfiles públicos y captación. |
| Panel profesional | Onboarding, documentos, facturación, agenda, membresía y gestión diaria. |
| App de apoyo profesional | Alertas, gestión rápida y seguimiento operativo. |
| Admin | Operación, soporte, verificación, riesgo y resolución. |

## Flujos obligatorios

- cliente descubre profesionales por necesidad y zona
- cliente envía solicitud
- profesional acepta o rechaza
- se abre chat
- profesional propone presupuesto y disponibilidad
- cliente aprueba
- se autoriza o cobra el pago definido
- el servicio se ejecuta
- se facilita la factura del servicio
- se calcula la comisión
- se procesa el payout
- el cliente deja reseña

## Criterios de éxito del MVP

### Producto

- el flujo principal puede completarse sin intervención manual en la mayoría de los casos sanos
- el cliente entiende qué hacer en cada estado
- el profesional puede operar sin salir constantemente de la plataforma

### Negocio

- existe densidad mínima de profesionales activos por categoría y zona
- una parte material de las solicitudes termina en servicio completado
- la membresía y la comisión son comprendidas y aceptadas por la oferta

### Operación

- el equipo puede verificar profesionales y resolver incidencias sin procesos improvisados
- los pagos y facturas tienen trazabilidad suficiente
- soporte puede reconstruir el historial completo de una solicitud

## Criterio de corte

Si una funcionalidad no mejora claramente la confianza, la conversión o el control operativo del flujo principal, debe esperar a una fase posterior.
