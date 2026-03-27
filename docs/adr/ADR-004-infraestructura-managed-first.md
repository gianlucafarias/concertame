# ADR-004: Infraestructura Managed-First

- Estado: Aceptado
- Fecha: 2026-03-06

## Contexto

El equipo inicial debe concentrarse en producto, dominio e integración con terceros. Operar infraestructura compleja demasiado pronto desviaría foco y aumentaría riesgo.

## Decisión

Se prioriza infraestructura gestionada para base de datos, storage, colas, observabilidad y despliegue, manteniendo control sobre el dominio y la integración.

## Consecuencias

- menor carga operativa inicial
- mejor velocidad de entrega
- dependencia controlada de proveedores de infraestructura
- necesidad de encapsular servicios para conservar capacidad de sustitución razonable

## Alternativas descartadas

- self-hosting temprano, por coste operacional
- orquestación pesada desde v1, por no aportar valor proporcional en esta etapa
