# ADR-006: Modelo Fiscal Asistido al Profesional

- Estado: Aceptado
- Fecha: 2026-03-06

## Contexto

ConcertaMe necesita facilitar facturación y control económico sin asumir innecesariamente una carga fiscal más compleja de la que el MVP puede sostener.

## Decisión

El profesional será el emisor de la factura del servicio con asistencia de ConcertaMe. La plataforma emitirá su propia factura de comisión por separado.

## Consecuencias

- menor complejidad regulatoria inicial que facturar todo desde la plataforma
- mejor experiencia para el profesional frente a un proceso manual externo
- necesidad de integrar o modelar correctamente numeración, emisión y conservación documental

## Alternativas descartadas

- factura totalmente manual del profesional, por mala experiencia y menor control
- que la plataforma facture todo desde el inicio, por mayor carga fiscal y operativa
