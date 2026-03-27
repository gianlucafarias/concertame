# Dashboard Search Context Design

## Problem

The dashboard currently shows wizard search context in a dismissible top banner. That pattern feels detached from the actual search and filter controls, especially on mobile where it competes with the map and floating actions. As a result, users cannot easily confirm that results reflect what they entered in the wizard.

## Goal

Make the active search visible at all times so users understand why they are seeing the current results, without turning the map into a stack of oversized overlays.

## Decision

Replace the dismissible banner with a persistent `Tu busqueda` module integrated into the search controls.

### Desktop

- Place the module in the left sidebar.
- Position it directly below the search input and above categories and filters.
- Show:
  - primary chips for category, location, and urgency
  - a compact row for selected needs/problems
  - a secondary row for active dashboard filters such as price, rating, distance, availability, and search text
- Include an `Editar` action that reopens the wizard with the previous draft prefilled.

### Mobile

- Place the module inside the floating control stack, directly below the search bar and above category chips.
- Keep it compact and always visible.
- Limit visual height to a dense 2-3 row layout.
- Summarize overflow instead of growing vertically. Example: show first 2 needs and then `+2`.
- Keep the map as the main visual surface.

## Interaction Rules

- Remove the close button.
- Only render data that exists.
- Reflect live dashboard filter changes in the module so search refinement feels explicit.
- `Editar` should reopen the wizard with category, problems, urgency, location, and coordinates already loaded.

## Implementation Notes

- Extract the UI into a reusable component with compact and expanded variants.
- Add route state support on the home page so the wizard can open prefilled from the dashboard.
- Extend `SearchWizard` props to accept an initial draft beyond category and query.

## Verification

- Desktop: the search summary stays visible while browsing results.
- Mobile: the summary stays readable without dominating the map.
- Editing the search reopens the wizard with previous user inputs restored.
