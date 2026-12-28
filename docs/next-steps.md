# Next steps for luna-ui

Plan for the next session. `CLAUDE.md` loads automatically and holds the settled decisions, so this file only covers what to do next and what to check.

## Paste this to start the session

```
Read CLAUDE.md and docs/next-steps.md, then build Tabs with the luna-component skill.

- Get the spec with `pnpm spec Tabs` and read the file in parts. Don't start a sub-agent to read Figma.
- Ask me the scope questions in one round, with a recommended answer for each, before you write code.
- I commit myself, so give me the git commands and don't run `git commit`, and leave out the Co-Authored-By line.
```

## State at the end of the last session

- Built and committed: **Button**, **Badge**, **Input**, **Checkbox**, **Radio** and **Switch**, checked in the browser against Figma.
- Built and committed, not yet checked by hand: **Card** and **CardList**, **Tooltip**, **Container**, **Select**, **Menu**, **Search**, **Paginator**, **Chip**, **Message** (`ValidationMessage`, `Message`, `Toast`), **Popover** (with `info` on Input, Checkbox, Radio and Switch) and **Modal**.
- Built, **uncommitted**, not yet checked: **Table** (`Table` from `L2-Table`: `variant` interactive or simple, data-driven `columns` and `rows`; sort, selection with select-all over pages, density, sticky header, empty and loading states, tree rows, expanded detail, drag reorder, toolbar, filter panel, header menu and column settings; it never sorts or pages the rows itself). Files: `table.tsx`, `table-cells.tsx`, `table-column-menu.tsx`, `table-filter-panel.tsx`, `table-toolbar.tsx`, `table-types.ts`, `use-reorder.ts`, plus small exports added to `card.tsx` (`Skeleton`) and `chip.tsx` (`Dot`, `SeverityShape`, `statusDot`).
- Tooling: `pnpm tokens`, `pnpm spec <page>` and the `luna-component` skill. `cn` (src/lib/utils.ts) knows Luna's `text-*` type styles.
- All checks passed: typecheck, lint, 402 tests, `pnpm build`.
- Still to build (1 of the first slice): **Tabs** (Figma page Tabs, node 61030-5052; Base UI has `tabs`).
- Checkbox, Radio and Switch share `control-field.tsx`. Select and Menu share `menu-parts.tsx`. Table's rows and column settings share `use-reorder.ts`, which has CardList's logic (CardList still has its own copy).

## 1. The user's checks, by hand against Figma

The user compares each component and reports mismatches with screenshots. Still open, in the order they were built: Card and CardList, Tooltip, Container, Select, Menu, Search, Paginator, Chip, Message, Popover (and `info`), Modal, Table. The list of what to look at for each is in `CLAUDE.md` under Open items.

Table needs the most care. Things that could only be checked in headless Chrome light mode so far:

- Dark mode, including the row stripe (the two row tokens are the same grey in light mode).
- Row heights at 28, 32 and 40px, and the header and cell spacing.
- The sticky header inside `maxHeight`, and sticky pinned columns while scrolling sideways.
- The header menu (shows on hover), Autosize (it measures real widths, so it only works in a browser), resizing by dragging.
- Drag to reorder rows and column settings, and the drop line.
- The toolbar wrapping in a narrow table, and the filter panel.

## 2. Next component: Tabs

Last of the first slice. Expected scope questions: Figma's variants and sizes, whether the panel is part of the component or only the list, controlled and uncontrolled value, overflow behavior, icons and counts in a tab, and what is left out. Base UI has `tabs`; check `node_modules/@base-ui/react/docs/react/components/tabs.md`.

## 3. What Table still needs

Left out on purpose, in rough order of value:

1. **Stats card**, then `L2-Table_Full-Composition`: the table with a row of stat cards above it. Stats card is its own Figma set, left for later in Card.
2. **`L2-Table_Group`**: up to 8 stacked table units with a group label (the page says little about how groups behave: ask).
3. **Real indicator components**, then swap them into Table: Status indicator (`L2-Status_Indicator`), Severity indicator (`L2-Severity_Indicator`) and Tag (`L2-Tag`). Table draws its own dot, shape and tag in `table-cells.tsx` until then. Badge's "Status and Severity indicators" left-for-later item is the same work.
4. **More built-in cell types**: Dropdown, Input, Inline Message, Platform and Image are `type: "custom"` today. Build them in once Select, Input and ValidationMessage have small cell forms. Add the cell **error icon** with them.
5. **Pin to the right**, which needs sub-menus in Menu (Figma's Pin column has an arrow). Menu's sub-menus are left for later.
6. **Keyboard grid navigation** between cells (arrow keys). It is a plain `<table>` now: Tab goes to each button.
7. **Virtualization** for large row counts. The docs say to paginate past 250 rows, so only do it if a screen needs it.
8. **The 10,000-results notice**: a page-level Message when results are capped. It is the screen's job; consider a documented example.
9. **Tree and flat view toggle** from the docs, and the pagination inside an expanded detail. Both are the screen's job today (a nested `Table` takes `pagination`).
10. **Touch support for dragging** rows and columns (native drag and drop does not work on touch). Same gap in CardList.
11. **A state helper for the docs' "remember per user"**: `columnState` is controlled and the screen stores it. A small `useTableState` that persists to storage could be added if screens repeat it.
12. Move CardList onto `use-reorder.ts`, so the drag logic lives in one place.

## 4. Other components' left-for-later lists

Each is in its registry notes and in `CLAUDE.md`. Collected here so the next session can pick:

- **Card:** Stats card, Nested and Collapsed/Expanded, the footer's help icon, Key-Value, Status Indicator and Tag.
- **Modal:** full-page modal, sidesheet, an unsaved-changes helper, Arrow, Second Primary, the header's Scrolled state.
- **Select:** the menu's search field (Autocomplete's job), matched-text highlight, sub-menu chevron, skeleton rows, and the helper icon (`info`, see below).
- **Menu:** sub-menus, the search field, link rows, a destructive row.
- **Chip:** the filter chip's `Leading` property and a free leading slot.
- **Message:** `ValidationMessage`'s `Toggle` property.
- **Paginator:** Figma's `Results`, `Selection` and `Selection count` properties (the docs say not to add them).
- **Input:** Count, Password and Text area variants, the 32px small field, the clear button.
- **Badge:** Count, Tenant Type, Status and Severity indicators, the Sophos AI icon.
- **Checkbox:** checkbox groups. **Radio:** group label and error message.
- **Separate Figma pages not built:** Pick list (448813-71), Cascade select (454253-71), Autocomplete (460360-15099), List (454108-71), Stats card, Data visualization.

## 5. Small follow-ups

Do these when they fit, not first:

1. Input: decide whether to reserve space for messages, as Figma does.
2. Select: add `info` (the helper icon). It takes `InfoPopover` the way Input does; the label is a `peer-data-*` sibling of the trigger.
3. Registry formatting: the Input, Select, Tabs, Tooltip and Table entries in `src/showcase/registry.ts` have long or awkward lines. A Prettier config (no semicolons, double quotes, 120 columns) would fix it. Until then do not run Prettier on that file.
4. Prettier config in general: the repo style is unwritten. Add `.prettierrc` so `pnpm prettier --write` works without flags.
5. Table's preview file is large; split the examples if more are added.

## 6. After each component

- Run typecheck, lint, tests and `pnpm build`, and confirm Tailwind generated every class (the skill explains how).
- Give the user the commit commands, with no `Co-Authored-By` line. The user commits themselves.
- Add anything learned to the skill's pitfalls list.

## 7. After the first slice

- Remove the `shadcn` runtime dependency (`shadcn/tailwind.css` import) and decide how to ship luna-ui: an npm package, a registry, or both. Also keep the `cn` dependency in mind.
- Decide whether luna-ui becomes public. Until then treat it as internal to Sophos and keep brand assets (like the Sophos AI icon) in a separate layer.
- Replace Lucide with Figma's Material-style icons where a component needs one Lucide lacks.
- Add `GLOSSARY.md` terms as new ones come up (Table, Density, Pinned column, Detail row are candidates), and an ADR only for hard-to-reverse choices.
- Consider a Showcase page of full screens (a Cases table with stats, filters and a modal) to prove the components fit together.
