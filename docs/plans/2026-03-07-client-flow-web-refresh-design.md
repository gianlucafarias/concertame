# Client Flow Web Refresh Design

- Fecha: 2026-03-07
- Estado: Aprobado para implementación

## Objetivo

Rehacer la superficie pública de `apps/web` para que se vea y se recorra como el producto real de ConcertaMe, manteniendo por ahora datos mock persistidos en `localStorage`.

La meta ya no es mostrar un sandbox con búsqueda, sino validar el flujo cliente completo con una interfaz mobile-first coherente con las pantallas de diseño compartidas.

## Principios aprobados

- La experiencia pública debe sentirse como producto real, no como demo.
- La primera pregunta visible debe ser `¿Qué servicio necesitas?`
- Web y mobile comparten el mismo comportamiento base.
- El mapa es la superficie protagonista en resultados.
- El usuario elige un profesional concreto después de revisar señales de confianza.
- Chat y presupuesto se habilitan solo después de que el profesional acepte la solicitud.
- En esta iteración se implementa solo el flujo cliente.

## Alcance del flujo cliente

1. Inicio guiado:
   - servicio
   - ubicación
   - urgencia
2. Paso corto para entender mejor el problema
3. Resultados:
   - mapa protagonista
   - chips de categoría
   - profesionales seleccionables
4. Perfil del profesional:
   - credenciales
   - experiencia
   - tarifas orientativas
   - disponibilidad
   - reseñas
5. Envío de solicitud
6. Confirmación y espera de aceptación
7. Chat habilitado al aceptar
8. Presupuesto
9. Selección de horario
10. Seguimiento del servicio
11. Pago final

## Superficies fuera de la experiencia pública

- login de cliente/profesional
- panel profesional
- operaciones/admin
- cualquier navegación interna o etiquetas de sandbox

Estas superficies pueden seguir existiendo en el repositorio, pero no forman parte del recorrido principal del producto en esta etapa.

## Decisiones de diseño

### Dirección visual

- Lenguaje visual basado en azul intenso, blanco y neutros fríos.
- Interfaz mobile-first con adaptación real a desktop, no una simple simulación de teléfono centrada.
- En desktop, `home`, `buscar` y `perfil` se resuelven con composiciones propias de pantalla grande, manteniendo el mismo flujo y el mismo lenguaje visual.
- Jerarquía visual inspirada en las pantallas compartidas:
  - mapas amplios
  - tarjetas altas
  - tipografía condensada para títulos
  - CTAs sólidos y claros
- La UI debe sentirse utilitaria y confiable, no editorial ni de dashboard SaaS.
- La UI debe seguir sintiéndose producto real y confiable incluso cuando desktop use una composición más amplia y más jerárquica.

### Navegación

- La cabecera superior del intento anterior desaparece.
- La navegación principal del cliente se resuelve como app:
  - top bars por pantalla
  - bottom tabs solo en pantallas donde aporte continuidad
- El flujo principal vive en rutas cliente encadenadas:
  - `/`
  - `/buscar`
  - `/professionals/[slug]`
  - `/requests/[id]`
  - `/requests/[id]/chat`
  - `/requests/[id]/quote`
  - `/requests/[id]/schedule`
  - `/requests/[id]/tracking`
  - `/requests/[id]/payment`

### Datos mock

- El estado base sigue en `DemoProvider`.
- Los datos mock deben soportar:
  - perfiles más ricos de profesionales
  - densidad suficiente de oferta en categorías clave para que los resultados no se sientan vacíos
  - solicitud creada por el cliente
  - aceptación
  - presupuesto
  - agenda
  - estados de seguimiento
  - pago final
- La simulación no se presenta como demo. La interfaz debe mostrar estados reales del producto aunque los datos sigan siendo mock.

## Ajustes estructurales

- `AppChrome` deja de ser la shell pública principal.
- La home, búsqueda, perfil y seguimiento se rehacen sobre un sistema visual nuevo.
- `packages/domain` se amplía solo lo necesario para soportar el flujo cliente.
- Se actualizan `README.md` para reflejar el nuevo estado del producto y del repo.

## Criterios de calidad

- La primera pantalla comunica acción inmediata.
- El flujo completo puede recorrerse sin entrar a superficies internas.
- Cada pantalla mantiene coherencia visual con las referencias compartidas.
- La app funciona correctamente en mobile y desktop, con composición adaptativa y jerarquía clara en pantallas anchas.
- `lint`, `typecheck` y `build` deben seguir verdes.

## Riesgos a evitar

- volver a caer en una home centrada solo en búsqueda
- mezclar cliente y profesional en la misma navegación
- dejar visibles señales de sandbox o backoffice
- diseñar pantallas aisladas sin continuidad de flujo
- sobrecargar el alcance con integraciones reales antes de tiempo
