# ADR-002: Monolito Modular

- Estado: Aceptado
- Fecha: 2026-03-06

## Contexto

El producto tiene flujos muy acoplados a dinero, estados y operación. Separar microservicios desde el inicio aumentaría coste de coordinación, despliegue y observabilidad.

## Decisión

Se adopta un backend como monolito modular, con módulos de dominio explícitos y posibilidad de extraer piezas más adelante si existe evidencia operativa o de equipo.

## Consecuencias

- mayor velocidad inicial de entrega
- menor complejidad operativa
- necesidad de disciplina en límites de módulos y dependencias internas
- extracción futura posible de workers o capacidades especializadas si el producto lo requiere

## Alternativas descartadas

- microservicios tempranos, por sobrecoste operativo
- backend sin módulos claros, por riesgo de acoplamiento y deuda acelerada
