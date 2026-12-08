# Icon Control

## Purpose
- Keep icon choice, naming, and accessibility consistent across the static archive runtime.
- Centralize icon decisions so future AI-generated screens do not introduce uncontrolled icon drift.

## Approved Source
- These rules cover site-owned controls, including the header shared with Design. The imported Form Archive directory and specimens keep their own controls and glyphs.
- The archive self-hosts Google Material Symbols Outlined with its [font license](../../../assets/fonts/material-symbols-LICENSE.txt).
- Official icon browser and source reference: `https://fonts.google.com/icons`
- Do not mix Rounded or Sharp variants into the published runtime unless the design constitution is updated first.
- Do not add image-based PNG icon assets for normal UI controls.

## Canonical Runtime Owner
- `assets/js/shared/icons.js` owns the shared icon registry and the default Material Symbols rendering helper.
- Use semantic registry keys before adding a new raw glyph name to page code.

## Registry Rules
- Add new icons to `window.AppIcons.ICONS` before using them in runtime code.
- Use semantic keys such as navigation, actions, and categories instead of scattering raw glyph names.
- Pair each registered Material name with a distinct Unicode fallback in the registry. The subset maps it to the Material outline. A system font displays the character while the subset loads or if it fails. Use `glyphFor(name)` when changing a mounted icon’s text.

## Markup Rules
- Use the shared rendering pattern from `window.AppIcons.renderIcon(...)` in JavaScript-generated markup.
- Static HTML should use the same classes and place the registry’s single Unicode character inside the span. The search control uses this markup.

```html
<span class="icon icon--material material-symbols-outlined" aria-hidden="true">⌕</span>
```

- Treat decorative icons as hidden from assistive technology by default.
- Icon-only buttons must carry an accessible name on the button element with `aria-label`.

## When SVG Is Allowed
- Use SVG instead of Material Symbols only when one of these is true:
  - the icon must be product-specific or brand-specific
  - the icon needs multi-tone styling or fine-grained animation
  - the icon shape must deviate from the Material Symbols family

## Current Approved Inventory
- Navigation uses collection, library, close, previous, next, list, grid, search and reading-link glyphs.
- Actions cover light and dark appearance, copy feedback, home film playback and bookmarks. The [semantic registry](../../../assets/js/shared/icons.js) lists the complete set.
- Notes category disclosure uses a rotating chevron.

## Change Workflow
- Add or change the icon in `assets/js/shared/icons.js`.
- Regenerate the [shell font subset](../../../assets/fonts/README.md) so the newly registered name renders its glyph.
- Update any touched static markup to the canonical class and accessibility pattern.
- Run `node scripts/check-icon-control.mjs`.
- Update this doc and any design-system rule that changed in the same turn.
- Verify archive browse and note read flows after icon changes.
