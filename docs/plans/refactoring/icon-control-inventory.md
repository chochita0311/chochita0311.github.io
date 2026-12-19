# Icon Control Inventory

## Purpose

Record the April 2026 baseline icon inventory for the refactor track, including the archive entry paths updated during the April route migration. The current site uses the self-hosted subset and the shared registry documented in Icon Control. [Current source and scope](../../policies/system/icon.md#approved-source)

## Runtime source approved in April 2026

- Google Material Symbols Outlined loaded from Google Fonts in:
  - `index.html`
  - `archive/index.html`
  - `archive/note/index.html`

## Icon names verified in April 2026

- Navigation and structure:
  - `expand_more`
  - `chevron_left`
  - `chevron_right`
  - `search`
- Actions and utility:
  - `ios_share`
  - `bookmark`
  - `more_horiz`
  - `sell`
- Category and taxonomy:
  - `menu_book`
  - `memory`
  - `folder`

## Verified Usage Sites

- `index.html`
  - top navigation disclosure
  - nested menu chevrons
  - topbar search field
  - footer links
  - note breadcrumbs
  - note action buttons
  - pagination buttons
- `archive/index.html`
  - top navigation disclosure
  - nested menu chevrons
  - topbar search field
  - footer links
  - note breadcrumbs
  - note action buttons
  - pagination buttons
- `archive/note/index.html`
  - top navigation disclosure
  - nested menu chevrons
  - topbar search field
  - footer links
  - note breadcrumbs
  - note action buttons
- `assets/js/sidebar.js`
  - category icons for English and Technology
  - category fallback icon
- `assets/js/index-note-detail.js`
  - archive footer pagination
  - inline detail breadcrumbs

## Notes

- The published runtime previously hardcoded raw icon names directly in both static HTML and JavaScript-rendered markup.
- Accessibility naming for icon-only note action buttons was not explicit in the baseline markup.
