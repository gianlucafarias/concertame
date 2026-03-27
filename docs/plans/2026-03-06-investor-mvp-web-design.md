# Investor MVP Web Design

- Fecha: 2026-03-06
- Estado: Aprobado para implementación

## Objetivo

Construir un MVP funcional y demoeable para mostrar la propuesta de valor de ConcertaMe a potenciales inversores y primeros colaboradores, sin depender aún de backend real ni integraciones productivas.

## Resultado esperado

El MVP debe permitir recorrer una historia completa:

1. un cliente busca un profesional por categoría, urgencia y zona
2. compara resultados en lista y mapa visual
3. abre un perfil profesional
4. envía una solicitud
5. el profesional la ve y la acepta
6. propone un presupuesto y una fecha
7. el cliente ve el avance del servicio
8. operaciones puede revisar y cambiar estados mínimos

## Decisiones de implementación

- El MVP vive dentro del monorepo real, no en un repo separado.
- La superficie inicial será `apps/web`.
- El producto funcionará con `datos mock` y persistencia local simple.
- No se implementa backend real en esta fase.
- La UI debe verse como producto serio y no como prototipo descartable.

## Alcance funcional

### Cliente

- home con identidad visual
- buscador por categoría, urgencia y zona
- resultados con mapa de demostración y cards de profesionales
- perfil profesional
- formulario de solicitud
- vista del estado de la solicitud

### Profesional

- panel básico con solicitudes recibidas
- aceptación o rechazo
- propuesta de presupuesto
- propuesta o confirmación de franja horaria

### Operaciones

- panel básico para aprobar profesionales mock
- actualización manual de estados clave

## Fuera de alcance

- auth real
- pagos reales
- facturación real
- chat realtime real
- notificaciones push reales
- integraciones de mapas reales
- backend y base de datos reales

## Arquitectura de frontend

- `apps/web` se implementa con Next.js y TypeScript
- la app usa App Router
- las pantallas se construyen con componentes reutilizables y layout responsive
- la capa mock se separa de los componentes de UI
- el dominio mínimo compartido vive en `packages/domain`

## Estructura prevista

```text
apps/web/
  src/app/
  src/components/
  src/features/
  src/lib/
  src/mocks/
packages/domain/
  src/
```

## Dirección visual

- identidad basada en azul confianza + blanco + neutros suaves
- interfaz mobile-first pero sólida en desktop
- estética limpia, editorial y funcional
- uso del collage de oficios como recurso de marca
- evitar look genérico de dashboard SaaS

## Criterios de calidad

- el MVP debe cargar y navegar con fluidez
- las pantallas deben ser aptas para demo en mobile y desktop
- el repositorio debe mantener estructura limpia y README vigentes
- la capa mock debe ser fácil de reemplazar por SDK/backend real

## Siguiente evolución

Una vez validado el MVP, la siguiente fase consistirá en:

- extraer contratos más firmes en `packages/sdk`
- implementar `apps/api`
- sustituir la capa mock por datos reales de forma modular
