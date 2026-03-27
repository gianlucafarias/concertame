# Mobile Client Design System Implementation Plan

- Fecha: 2026-03-09
- Estado: Propuesto como siguiente paso

## Contexto

La skill `brainstorming` ya dejó aprobado el diseño de la base compartida para la futura app cliente en Expo. En esta sesión no existe una skill disponible de `writing-plans`, por lo que este documento deja el plan operativo de implementación como fallback explícito.

## Objetivo operativo

Preparar una base nativa reutilizable para `apps/mobile` que replique el system design de `apps/web` y habilite después el diseño de pantallas cliente sin rehacer estilos pantalla por pantalla.

## Fase 1. Bootstrap Expo

### Trabajo

- crear `apps/mobile` como app Expo con TypeScript
- activar `Expo Router`
- configurar aliases y estructura `app/` + `src/`
- dejar una pantalla mínima funcional

### Salida esperada

- la app abre en local
- existe `_layout.tsx`
- las rutas están separadas de componentes y utilidades

## Fase 2. Package compartido de diseño

### Trabajo

- crear `packages/design-system`
- modelar tokens de color, tipografía, radios, spacing, sombras y estados
- documentar el origen de esos tokens desde `apps/web`

### Salida esperada

- `apps/mobile` puede importar tokens semánticos desde un package compartido
- no hay colores o radios hardcodeados sin justificación

## Fase 3. Tema nativo

### Trabajo

- crear `design-provider`
- cargar fuentes de marca
- resolver tema semántico a valores de React Native
- preparar helpers de color y layout

### Salida esperada

- tipografías y colores base disponibles en toda la app
- una pantalla de prueba ya refleja la identidad visual base

## Fase 4. Primitives

### Trabajo

- implementar `Text`
- implementar `Button`
- implementar `Input`
- implementar `Card`
- implementar `Badge`
- implementar `Avatar`
- implementar `Screen`
- implementar `Section`
- implementar `TopBar`
- implementar `BottomActionBar`
- implementar `Chip`

### Salida esperada

- los componentes básicos tienen variantes y estados estables
- no se depende de estilos sueltos dentro de rutas

## Fase 5. Patrones cliente

### Trabajo

- implementar `StatusBadge`
- implementar `MetaRow`
- implementar `SearchField`
- implementar `EmptyState`
- implementar `ProfessionalListItem`
- implementar `BottomPanel`

### Salida esperada

- se puede montar un primer flujo cliente sin inventar componentes intermedios

## Fase 6. Showroom interno

### Trabajo

- crear una ruta `design-preview`
- mostrar tokens, variantes, estados y combinaciones
- incluir referencias suficientes para comparación visual con web

### Salida esperada

- existe una superficie única para validar fidelidad antes de diseñar pantallas reales

## Verificación mínima

- typecheck del package compartido y de `apps/mobile`
- arranque local de Expo
- revisión visual manual en `iOS + Android`
- validación de fuentes, alturas, radios, contraste, elevación y safe areas

## Orden recomendado de ejecución

1. Bootstrap Expo
2. Package compartido
3. Tema nativo
4. Primitives
5. Patrones
6. Showroom
7. Diseño de pantallas cliente

## Riesgos de implementación

- mezclar decisiones de flujo con decisiones de sistema visual
- copiar clases web en lugar de traducirlas a reglas nativas
- introducir dependencias nativas innecesarias demasiado pronto
- cerrar el trabajo sin showroom o sin validación cruzada en ambas plataformas
