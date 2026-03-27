# Mobile Client Design System Design

- Fecha: 2026-03-09
- Estado: Aprobado para implementación

## Objetivo

Construir la base de diseño de la futura app nativa cliente en `apps/mobile`, trasladando con alta fidelidad la identidad visual ya existente en `apps/web`.

La meta de esta fase no es diseñar pantallas finales del flujo cliente, sino fijar una base compartida de tokens, primitives y patrones nativos para Expo que preserve el tema visual de la web en `iOS + Android`.

## Principios aprobados

- La app móvil arranca directamente en producto, no en marketing.
- La fuente de verdad visual inicial es `apps/web`.
- La app nativa debe verse igual a la web en cuanto a tema, jerarquía y lenguaje visual.
- Solo se adapta lo necesario para contexto móvil:
  - layout
  - navegación
  - gestos
  - densidad
- Primero se construye la base del sistema de diseño y después se piensan las pantallas.
- La base debe servir desde el inicio para `iOS + Android`.
- Los tokens y reglas semánticas deben centralizarse en un package compartido del monorepo.
- Los componentes visuales nativos deben vivir en `apps/mobile`, no en el package compartido.

## Alcance de esta fase

### Incluido

1. Bootstrap de `apps/mobile` como app Expo con `Expo Router`
2. Package compartido para tokens de diseño
3. Extracción de identidad visual desde la web actual
4. Capa de tema nativa para Expo
5. Primitives nativas base
6. Patrones cliente reutilizables base
7. Ruta interna de showroom para validar fidelidad visual

### Fuera de alcance

- pantallas finales del flujo cliente
- flujos de negocio completos
- auth real
- integración con API
- shared components literales entre web y React Native
- migración completa de `apps/web` para consumir el nuevo package compartido

## Fuentes de verdad iniciales

La extracción parte explícitamente de estos archivos de `apps/web`:

- `apps/web/src/index.css`
- `apps/web/tailwind.config.ts`
- `apps/web/src/components/ui/button.tsx`
- `apps/web/src/components/ui/input.tsx`
- `apps/web/src/components/ui/card.tsx`
- `apps/web/src/components/ui/badge.tsx`
- `apps/web/src/pages/DashboardPage.tsx`
- `apps/web/src/pages/UserDashboard.tsx`
- `apps/web/src/components/SearchWizard.tsx`
- `apps/web/src/components/ProfessionalProfile.tsx`
- `apps/web/src/components/user/UserRequestsPage.tsx`
- `apps/web/src/components/user/UserChatPage.tsx`

## Decisiones de diseño

### 1. Arquitectura base

- Se crea un package nuevo en `packages/design-system`.
- Ese package concentra:
  - tokens
  - nombres semánticos
  - escalas
  - estados visuales
  - reglas de variantes
- `apps/mobile` consume esos tokens y construye encima una capa nativa propia.
- `apps/web` no se reestructura todavía salvo que haga falta para referenciar mejor la documentación o futuras migraciones.

### 2. Tokens a extraer

Se portan primero estos grupos de tokens desde `apps/web/src/index.css` y `apps/web/tailwind.config.ts`:

- color semántico:
  - `background`
  - `foreground`
  - `card`
  - `popover`
  - `primary`
  - `primary-light`
  - `primary-dark`
  - `secondary`
  - `muted`
  - `accent`
  - `destructive`
  - `success`
  - `warning`
  - `border`
  - `input`
  - `ring`
- tipografía:
  - `heading = Space Grotesk`
  - `body = Inter`
- radios:
  - base `0.75rem`
  - derivados `lg`, `md`, `sm`
- elevación:
  - `shadow-sm`
  - `shadow-md`
  - `shadow-lg`
  - `shadow-xl`
- estados:
  - default
  - pressed
  - focused
  - disabled
  - success
  - warning
  - destructive

### 3. Primitives nativas iniciales

La primera capa de UI nativa debe incluir:

- `Text`
- `Button`
- `Input`
- `Card`
- `Badge`
- `Avatar`
- `Screen`
- `Section`
- `TopBar`
- `BottomActionBar`
- `Chip`

Estas primitives deben reproducir el lenguaje visual web sin depender de Tailwind ni de clases CSS.

### 4. Patrones cliente base

Encima de las primitives se construyen patrones de producto reutilizables:

- `StatusBadge`
- `MetaRow`
- `SearchField`
- `EmptyState`
- `ProfessionalListItem`
- `BottomPanel`

La intención es impedir que futuras pantallas del flujo cliente inventen estilos aislados.

### 5. Reglas de adaptación a móvil

- La identidad visual debe mantenerse.
- La interacción puede adaptarse.
- No se portan literalmente patrones web dependientes de hover, sidebar fija, tablas o overlays de escritorio.
- `glass-card` se traduce a superficies nativas con borde, elevación sutil y blur solo donde aporte valor real.
- `card-hover` se sustituye por estados `pressed` y pequeños cambios de elevación o escala.
- `focus-visible:ring` se traduce a estados nativos de foco consistentes con accesibilidad móvil.
- La navegación se resuelve con `Stack` y `Tabs` de Expo Router, no con shells web.

### 6. Estructura prevista

```text
packages/
  design-system/
    package.json
    src/
      tokens/
        colors.ts
        radius.ts
        spacing.ts
        typography.ts
        shadows.ts
        motion.ts
      semantic/
        theme.ts
        states.ts
        status.ts
      mappings/
        web-theme-source.ts
      index.ts

apps/
  mobile/
    package.json
    app.json
    tsconfig.json
    babel.config.js
    app/
      _layout.tsx
      (auth)/
      (tabs)/
      design-preview.tsx
    src/
      theme/
        design-provider.tsx
        use-design-theme.ts
        fonts.ts
      components/
        ui/
          button.tsx
          input.tsx
          card.tsx
          badge.tsx
          avatar.tsx
          text.tsx
          screen.tsx
          section.tsx
          top-bar.tsx
          bottom-action-bar.tsx
          chip.tsx
        patterns/
          status-badge.tsx
          meta-row.tsx
          search-field.tsx
          empty-state.tsx
          professional-list-item.tsx
          bottom-panel.tsx
      lib/
        color.ts
        haptics.ts
        layout.ts
```

## Secuencia aprobada

1. Crear `apps/mobile` con Expo Router
2. Crear `packages/design-system`
3. Portar tokens desde la web
4. Implementar tema nativo
5. Implementar primitives nativas
6. Implementar patrones cliente base
7. Crear `design-preview` para validación visual
8. Diseñar pantallas reales del flujo cliente

## Criterios de fidelidad

- mismos nombres semánticos del tema web
- misma paleta de marca
- mismas familias tipográficas
- misma sensación de jerarquía visual
- mismas señales de estado
- mismo lenguaje de cards, badges, inputs y botones
- adaptación permitida solo en layout e interacción móvil

## Validación

La base se considera lista cuando:

- Expo abre correctamente en `iOS + Android`
- las fuentes cargan y respetan la jerarquía definida
- el showroom permite comparar lado a lado con referencias web
- los componentes base reproducen el lenguaje visual de la web sin estilos ad hoc
- safe areas, headers y barras inferiores funcionan correctamente en ambas plataformas

## Riesgos a evitar

- duplicar tokens entre web y mobile sin una fuente clara
- intentar compartir componentes web y React Native de forma literal
- construir pantallas antes de estabilizar primitives
- sustituir la identidad actual por un tema móvil genérico
- validar solo en una plataforma y corregir la otra después
