# ADR-003: PostgreSQL como Fuente de Verdad

- Estado: Aceptado
- Fecha: 2026-03-06

## Contexto

ConcertaMe maneja identidades, estados de servicio, pagos, facturas, payouts, reseñas y datos geográficos. El núcleo requiere consistencia transaccional y capacidad de auditoría.

## Decisión

Se adopta PostgreSQL con soporte geoespacial como base de datos principal y fuente de verdad del sistema.

## Consecuencias

- consistencia fuerte para flujos transaccionales
- buena capacidad de consulta operativa y geográfica
- menor dispersión de datos críticos
- será importante diseñar bien índices, jobs y lectura de ranking para no degradar rendimiento

## Alternativas descartadas

- bases documentales como núcleo, por peor encaje para dinero y consistencia
- múltiples bases desde el inicio, por aumentar complejidad sin justificación
