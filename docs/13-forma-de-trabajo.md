# 13. Forma de Trabajo

## Objetivo

Definir una forma de trabajo simple y rigurosa para que ConcertaMe avance como startup con orden y sin burocracia innecesaria.

## Principios

- decidir poco, pero dejarlo escrito cuando importa
- construir por fases verificables
- evitar ideas sueltas sin aterrizaje en documentos
- usar la documentación como herramienta de alineación, no como formalidad
- priorizar consistencia operativa cuando un cambio afecta dinero, dominio o soporte

## Fuente de verdad

- la visión y el alcance viven en `01` y `02`
- el dominio y los flujos viven en `04` y `05`
- la arquitectura y los datos viven en `06` y `07`
- las decisiones estructurales viven en `docs/adr/`
- el roadmap y las métricas viven en `11` y `12`

Si una decisión importante solo existe en chat, aún no está cerrada.

## Cuándo escribir o actualizar documentación

- antes de empezar un bloque nuevo que cambie producto, arquitectura o integraciones
- al cerrar una decisión difícil o costosa de revertir
- al modificar estados, contratos o reglas del dominio
- al introducir un proveedor nuevo o cambiar uno existente
- al detectar un proceso manual recurrente que deba convertirse en sistema

## Política de README

- cada carpeta relevante del repositorio debe tener un `README.md` si su propósito no es obvio
- todo `README.md` debe describir responsabilidad, límites y relación con el resto del sistema
- si cambia el propósito de una app, paquete o carpeta, su `README.md` se actualiza en el mismo cambio
- un bloque no está terminado si su `README.md` quedó desalineado con la implementación
- los `README.md` no reemplazan los documentos de producto, dominio o arquitectura; los aterrizan localmente

## Definition of Ready

Un bloque está listo para construirse cuando existe, como mínimo:

- objetivo claro
- usuario o rol afectado
- contrato de entrada y salida
- estados del dominio impactados
- errores esperados
- impacto operativo
- documento o ADR actualizado si aplica

## Definition of Done

Un bloque se considera terminado cuando:

- el flujo principal funciona
- los errores esperados están resueltos o registrados
- existen trazas suficientes para soporte y operación
- la documentación afectada quedó actualizada
- la métrica o evento necesario quedó instrumentado
- los `README.md` afectados quedaron alineados con el cambio

## Ritmo recomendado

- semanal: revisión conjunta de producto, arquitectura y operación
- quincenal: revisión de roadmap, riesgos y deuda estructural
- mensual: revisión de KPIs, incidentes y aprendizajes de mercado

## Reglas para decisiones técnicas

- si cambia la forma del sistema, crear o actualizar ADR
- si cambia el dominio, actualizar primero documentación y luego implementación
- si una integración externa concentra demasiado conocimiento, mover ese conocimiento al adaptador interno
- no separar servicios por intuición; solo por necesidad medible

## Reglas para decisiones de producto

- no ampliar superficie si el flujo principal aún no es sólido
- no agregar funcionalidades que no mejoren confianza, conversión o control operativo
- no abrir una nueva categoría o zona sin revisar liquidez y soporte

## Reglas para backlog

- el backlog debe colgar de un documento o decisión concreta
- cada epic debe referenciar al menos un documento base
- cada ticket crítico debe dejar claro qué estado, regla o integración toca

## Señales de desorden

- decisiones repetidas en reuniones sin quedar asentadas
- cambios de estado resueltos en frontend
- pasos manuales no documentados
- integraciones críticas sin fallback
- métricas discutidas sin definición estable

Cuando aparezcan estas señales, el trabajo correcto no es construir más rápido, sino corregir la base.
