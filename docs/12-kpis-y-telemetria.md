# 12. KPIs y Telemetría

## Objetivo

Medir si ConcertaMe está construyendo un negocio sano y una plataforma operable, no solo si suma funcionalidades.

## North Star Metric

`Servicios completados y cobrados con satisfacción positiva`

Esta métrica combina demanda, oferta, ejecución y monetización. No debe medirse sola; necesita contexto operativo y de calidad.

## Embudo principal

### Demanda

- visitas web por categoría y zona
- registros de cliente
- búsquedas realizadas
- perfiles visitados
- solicitudes creadas
- solicitudes aceptadas
- presupuestos aprobados
- pagos autorizados
- servicios completados
- reseñas emitidas

### Oferta

- profesionales registrados
- perfiles completados
- verificaciones aprobadas
- profesionales con membresía activa
- profesionales con agenda configurada
- profesionales con al menos una aceptación

## Liquidez por categoría y zona

- profesionales activos por categoría y barrio
- ratio solicitudes / profesionales activos
- tiempo medio a primera respuesta
- tasa de expiración por falta de respuesta
- cobertura de agenda disponible por franja

## Calidad de oferta

- valoración media
- número de reseñas verificadas
- ratio de cancelación
- ratio de disputa
- tiempo medio de resolución de servicio

## Salud económica

- GMV procesado
- take rate efectivo
- ingresos por membresía
- refunds sobre GMV
- payouts retenidos o fallidos
- margen por categoría o zona

## Salud de plataforma

- disponibilidad del API
- latencia p95 de endpoints críticos
- retraso de colas
- error rate por integración
- fallos de webhook
- tiempo de recuperación ante incidentes

## Salud operativa

- tiempo de verificación
- tickets abiertos y cerrados
- tiempo medio de resolución
- porcentaje de overrides manuales
- porcentaje de servicios que requieren intervención interna

## Reglas de instrumentación

- todo flujo crítico debe emitir eventos consistentes
- cada dashboard debe tener owner
- ninguna métrica clave debe depender solo de herramientas externas
- cambios de definición de métrica deben documentarse

## Cadencia de revisión

- semanal: embudo, liquidez, incidentes
- quincenal: economía unitaria y riesgos
- mensual: revisión de cohortes, calidad y roadmap
