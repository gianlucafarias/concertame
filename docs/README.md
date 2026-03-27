# Documentación Base del Proyecto

## Objetivo

Esta carpeta reúne la documentación mínima necesaria para construir ConcertaMe con criterio técnico y de negocio desde el inicio.

La documentación debe ser:

- breve
- precisa
- versionada
- accionable
- mantenida junto con el producto

## Orden de lectura recomendado

| Documento | Propósito |
| --- | --- |
| [plans/2026-03-09-mobile-client-design-system-design.md](plans/2026-03-09-mobile-client-design-system-design.md) | Define la base de diseño compartida para portar la identidad visual de `apps/web` a la futura app cliente en Expo. |
| [plans/2026-03-09-mobile-client-design-system-implementation-plan.md](plans/2026-03-09-mobile-client-design-system-implementation-plan.md) | Ordena la implementación de la base nativa en Expo, el package compartido de tokens y el showroom de validación visual. |
| [plans/2026-03-07-client-flow-web-refresh-design.md](plans/2026-03-07-client-flow-web-refresh-design.md) | Define el rediseño de la experiencia pública web para representar el flujo cliente real con datos mock. |
| [plans/2026-03-06-investor-mvp-web-design.md](plans/2026-03-06-investor-mvp-web-design.md) | Documento histórico del primer enfoque web, útil como referencia del cambio de dirección. |
| [01-visión-del-producto.md](01-visión-del-producto.md) | Define el problema, la propuesta de valor y el posicionamiento del producto. |
| [02-alcance-mvp.md](02-alcance-mvp.md) | Fija el alcance de v1 y lo que explícitamente queda fuera. |
| [03-mapa-de-personas-y-roles.md](03-mapa-de-personas-y-roles.md) | Ordena actores, permisos y responsabilidades. |
| [04-modelo-de-dominio.md](04-modelo-de-dominio.md) | Define entidades, relaciones, estados e invariantes de negocio. |
| [05-flujos-clave.md](05-flujos-clave.md) | Describe cómo fluye el producto de punta a punta. |
| [06-arquitectura-del-sistema.md](06-arquitectura-del-sistema.md) | Documenta la forma del sistema y sus fronteras. |
| [07-modelo-de-datos-y-eventos.md](07-modelo-de-datos-y-eventos.md) | Describe persistencia, índices, eventos y jobs. |
| [08-integraciones-externas.md](08-integraciones-externas.md) | Define contratos, criterios y fallback de terceros. |
| [09-seguridad-y-compliance.md](09-seguridad-y-compliance.md) | Fija controles mínimos de seguridad, riesgo y cumplimiento. |
| [10-operación-y-soporte.md](10-operación-y-soporte.md) | Explica cómo se opera y soporta la plataforma. |
| [11-roadmap-tecnico-y-de-producto.md](11-roadmap-tecnico-y-de-producto.md) | Ordena fases, riesgos, dependencias e hitos. |
| [12-kpis-y-telemetria.md](12-kpis-y-telemetria.md) | Alinea medición de negocio, operación y plataforma. |
| [13-forma-de-trabajo.md](13-forma-de-trabajo.md) | Define cómo se toman decisiones, cómo se actualiza la documentación y qué condiciones mínimas debe cumplir cada bloque antes de construirse. |

## Política de mantenimiento

- Toda decisión irreversible o costosa de revertir debe registrarse como ADR en [docs/adr/](adr/).
- Todo `README.md` de raíz, app o package debe mantenerse vigente y actualizarse en el mismo cambio que modifique su responsabilidad o límites.
- Todo cambio de producto que afecte flujos, pricing, estados o alcance debe actualizar:
  - `02-alcance-mvp.md`
  - `04-modelo-de-dominio.md`
  - `05-flujos-clave.md`
- Todo cambio técnico que afecte arquitectura, datos o integraciones debe actualizar:
  - `06-arquitectura-del-sistema.md`
  - `07-modelo-de-datos-y-eventos.md`
  - `08-integraciones-externas.md`
  - el ADR correspondiente

## Regla de uso

La documentación no reemplaza la conversación entre producto, tecnología y operaciones, pero sí debe reemplazar las decisiones importantes que hoy solo existen en conversaciones.
