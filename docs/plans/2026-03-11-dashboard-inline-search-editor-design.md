# Dashboard Inline Search Editor Design

## Goal

Let users refine the main search directly from the dashboard without reopening the wizard or leaving the results view.

## Decision

Clicking the main search input opens an inline search editor in both desktop and mobile.

## Interaction

- The search input becomes the entry point for editing the core search.
- The editor reveals sections progressively:
  - category
  - needs/problem details
  - urgency
  - location
  - search CTA
- The flow is not presented as numbered steps or a wizard.
- The user stays on the dashboard and applies changes with `Buscar de nuevo`.

## Desktop

- The editor appears directly below the main search input inside the left sidebar.
- Category chips below the input are hidden while the editor is open to avoid duplicate controls.
- Advanced filters remain in their existing collapsible panel.

## Mobile

- The editor appears as a floating panel below the search input and above the map content.
- It uses internal scrolling when needed.
- The regular category chip strip is hidden while the editor is open.

## Data Model

- The editor uses draft state separate from the active dashboard filters.
- Clicking `Buscar de nuevo` applies the draft to:
  - search input label
  - category
  - needs/problems
  - urgency
  - location
- Price, rating, distance, availability and sort remain advanced filters.

## UX Notes

- The visible input value should reflect the current search in a human-readable way.
- If the visible input text is only a derived summary of selected search facets, it should not over-filter results by itself.
- The filter count still includes both search facets and advanced filters.
