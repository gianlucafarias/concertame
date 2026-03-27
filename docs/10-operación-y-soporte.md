# 10. Operación y Soporte

## Propósito

Definir cómo se opera ConcertaMe en el día a día para no depender de improvisación cuando aparezcan incidencias reales.

## Capacidades del backoffice

- búsqueda global por usuario, profesional, solicitud, pago e invoice
- visión completa del timeline de cada servicio
- revisión documental y fiscal
- suspensión o reactivación de perfiles
- overrides controlados de estados
- gestión de refunds, disputas y payouts
- trazabilidad de acciones internas

## Procesos operativos mínimos

### Verificación de profesionales

1. revisar documentación de identidad
2. revisar datos fiscales y de cobro
3. validar que el perfil público sea coherente
4. aprobar, rechazar o pedir corrección
5. registrar motivo y revisor

### Soporte a solicitudes

1. localizar la solicitud
2. revisar timeline y mensajes
3. identificar si el caso es de producto, operación o pago
4. resolver o escalar
5. dejar nota interna de cierre

### Refunds y disputas

1. confirmar elegibilidad por reglas o estado
2. recopilar evidencia
3. ejecutar refund o retención
4. notificar a las partes
5. cerrar con resolución auditada

## Clasificación de incidentes

| Severidad | Descripción | Ejemplo |
| --- | --- | --- |
| `SEV-1` | Impacto crítico en pagos, datos o indisponibilidad general | pagos duplicados o caída del núcleo |
| `SEV-2` | Impacto alto pero acotado | falla de chat o de facturación para parte de usuarios |
| `SEV-3` | Incidencia operativa manejable | perfil atascado en verificación |
| `SEV-4` | Consulta o mejora menor | duda de soporte sin bloqueo |

## Métricas operativas

- tiempo medio de verificación
- tiempo a primera respuesta del profesional
- solicitudes expiradas por falta de respuesta
- tasa de disputa
- tasa de refund
- tiempo medio de resolución de soporte
- porcentaje de acciones manuales sobre flujos críticos

## Cadencia

- revisión semanal de producto, tecnología y operación
- revisión quincenal de riesgos y backlog estructural
- revisión mensual de incidentes, fraude y calidad de oferta

## Reglas de operación

- toda acción manual sobre dinero debe requerir trazabilidad
- soporte no modifica dinero ni estados críticos sin derivación
- operaciones deja motivo en cada override
- si una incidencia se repite, debe convertirse en mejora de sistema o runbook

## Fallbacks manuales permitidos

- aprobación manual excepcional de factura
- reprogramación manual controlada
- suspensión temporal de un profesional
- corrección manual de estado cuando exista evidencia suficiente

Ningún fallback manual debe ocultar el problema. Debe dejar rastro y generar trabajo correctivo si se vuelve recurrente.
