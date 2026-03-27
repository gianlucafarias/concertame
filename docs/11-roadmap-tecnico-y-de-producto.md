# 11. Roadmap Técnico y de Producto

## Objetivo

Ordenar la construcción de ConcertaMe en fases con dependencias claras y criterios de salida verificables.

## Fase 0. Fundación

Entregables:

- documentación base
- ADRs iniciales
- estructura del monorepo
- estándares de desarrollo, CI y observabilidad

Dependencias:

- decisión cerrada sobre arquitectura base

Criterio de salida:

- el equipo puede empezar a construir sin vacíos conceptuales relevantes

## Fase 1. Identidad, oferta y operación base

Entregables:

- auth
- perfiles de cliente y profesional
- verificación manual
- membresías
- categorías y cobertura
- backoffice inicial

Dependencias:

- modelo de dominio
- política de verificación

Criterio de salida:

- un profesional puede completar onboarding y quedar listo para revisión y publicación

## Fase 2. Descubrimiento y solicitud

Entregables:

- búsqueda por zona y categoría
- mapa y lista
- perfil profesional
- agenda nativa
- creación y aceptación de solicitud
- apertura de chat
- notificaciones básicas

Dependencias:

- profesionales publicados
- datos geográficos consistentes

Criterio de salida:

- un cliente puede encontrar un profesional, enviar solicitud y abrir chat tras aceptación

## Fase 3. Presupuesto, cobro y documentación

Entregables:

- presupuestos
- autorización o seña de pago
- conciliación básica
- factura asistida del servicio
- factura de comisión
- payout al profesional

Dependencias:

- integración de pagos
- integración fiscal

Criterio de salida:

- un servicio puede cerrar su flujo económico completo con trazabilidad

## Fase 4. Calidad, ranking y adquisición

Entregables:

- reseñas
- ranking ajustado
- paneles de métricas
- landings SEO
- mejora de soporte y antifraude

Dependencias:

- volumen mínimo de interacciones para medir

Criterio de salida:

- el equipo puede optimizar conversión y liquidez con datos reales

## Riesgos principales

| Riesgo | Impacto | Mitigación inicial |
| --- | --- | --- |
| baja densidad de profesionales por zona | reduce conversión | limitar categorías y barrios iniciales |
| complejidad fiscal temprana | frena salida | facturación asistida y proveedor especializado |
| exceso de superficie en v1 | baja velocidad | recortar web transaccional y extras |
| alta carga operativa manual | rompe escalabilidad | admin desde v1 y automatización progresiva |
| mala elección de integraciones | deuda cara | adaptadores propios y ADRs |

## Hitos de validación

- primer grupo de profesionales verificados
- primera solicitud aceptada
- primer presupuesto aprobado
- primer pago capturado correctamente
- primera factura emitida
- primer payout conciliado
- primeras reseñas con circuito completo

## Regla de avance

No se abre una fase nueva si la anterior no tiene flujo operativo verificable o si el backoffice no puede soportarla.
