# Next steps for luna-ui

Plan for the next session. `CLAUDE.md` loads automatically and holds the settled decisions, so this file only covers what to do next and what to check.

## Paste this to start the session

```
Read CLAUDE.md and docs/next-steps.md, then build Checkbox with the luna-component skill.

This is the first real use of `pnpm spec` and the skill, so I want it to be a fair test:
- Get the spec with `pnpm spec Checkbox` and read the file in parts. Don't start a sub-agent to read Figma.
- Ask me the scope questions in one round, with a recommended answer for each, before you write code.
- I commit myself, so give me the git commands and don't run `git commit`.

At the end, tell me:
1. How many tokens the spec step cost.
2. Anything in `pnpm spec` or the skill that was missing, wrong or awkward.
3. What you changed in the script or the skill because of it.
```

## State at the end of the last session

- Built and committed: **Button**, **Badge**, **Input**, each with tests, a Showcase page and Figma notes.
- Built and committed: **Checkbox**, checked in the browser, with the Disabled state dimming the label and description as Figma does.
- Built and committed, checked in the browser: **Radio** and **Switch**. Switch's thumb slide and eased track are luna-ui's own motion.
- Built, not yet compared with Figma by hand: **Card** (added on request, outside the first slice of 12): `Card` with `variant` card or list-card, `interactive`, `selected`, `loading`, and `CardList` for drag-to-reorder. Stats card, Nested and Collapsed/Expanded are left for later.
- Built, not yet checked: **Table** (`Table` from `L2-Table`: `variant` interactive or simple, data-driven `columns` and `rows`; sort, selection with select-all over pages, density, sticky header, empty and loading states, tree rows, expanded detail, drag reorder, toolbar, filter panel, header menu and column settings; it never sorts or pages the rows itself; `L2-Table_Group` and `L2-Table_Full-Composition` left for later), **Modal** (`Modal` with `variant` confirmation, passive or transaction and three sizes; footer slots as props; Back; stacking by nesting), **Popover** (`L2-Popover`: `<Popover label title children sections icon trigger tooltip side>`, with the `info` prop on Input, Checkbox, Radio and Switch built on it; Select does not take `info` yet), **Message** (the `Messages` page as three components: `ValidationMessage`, `Message` the page banner, and `Toast` raised with `toast.success|info|error()` after mounting `<Toaster />` once; the three share the internal `message-parts.tsx`), **Chip** (`Chips` page: filter, category, status, severity and score variants; plain label unless given selected or dismiss props), **Paginator** (`L2-Paginator`, the table footer; owns the page maths; Default and Basic forms; page-size chip on Base UI Select), **Search** (`L2-Search` and the older compact field as `variant="compact"`; `onSearch` follows the docs' 3 characters and 500 ms; optional `results` opens the results menu under the field), **Menu** (action menu for any trigger, compound parts; shares its panel and rows with Select through the internal `menu-parts.tsx`), **Select** (from the Dropdown and Menu pages), **Container** (added on request: filled or surface, nested automatically, collapsible) and **Tooltip** (wraps one element, `content` and `side`).
- Built and committed tooling: `pnpm tokens` (generates `src/styles/tokens.css`), `pnpm spec <page>` (compact Figma spec), and the `luna-component` skill. `pnpm spec` now expands nodes that a boolean property (Label, Icon...) can show; before, they were collapsed.
- All checks passed: typecheck, lint, 402 tests, `pnpm build`. `cn` (src/lib/utils.ts) now knows Luna's `text-*` type styles: before, it dropped `text-label-large` when a text color followed.
- Still to build (1 of the first slice): Tabs.
- Checkbox, Radio and Switch share `src/components/ui/control-field.tsx` for the label row and description. The halo, focus ring and hover classes are still repeated in each, because their geometry differs.

## 1. Try the new workflow on Checkbox

This is a test of the script and the skill as much as a component. Run `/luna-component Checkbox` (or ask for it in words) and note:

- Does `pnpm spec Checkbox` give enough to build from? It was checked while writing this plan: one set, about 118 lines, with `Condition` (Unchecked, Checked, Indeterminate), `State` (Default, Hover, Disabled) and a `Label` boolean property. It has no Focus variant, so read how focus is drawn elsewhere (Button's page, or ask) and do not assume.
- How much of the spec file did you have to read? Read it in parts, not whole.
- Did anything force a sub-agent or a raw `--variant` dump? If yes, extend `scripts/lib/figma-tree.mts` and say what was missing.
- Did the skill's pitfalls list cover what went wrong? Add anything new to `.claude/skills/luna-component/SKILL.md` before finishing.

Expected scope questions for Checkbox: whether the label is part of the component, how Indeterminate is exposed (`checked="indeterminate"` in Base UI), and whether the focus ring is Button's 2px offset ring or something else (read the spec; do not assume).

## 2. Order for the rest of the first slice

| # | Component | Figma page (node id) | Why this order |
|---|---|---|---|
| 1 | Checkbox | Checkbox (461865-5566) | Starts the form-control family |
| 2 | Radio | Radio (461865-5568) | Same shape as Checkbox, reuse its patterns |
| 3 | Switch | Switch (460360-15103) | Same family; `Condition` is Off/On |
| 4 | Tooltip | Tooltip (60962-849) | Input's helper icon and icon-only buttons need it |
| 5 | Popover | Popover (454349-3) | Built as `Popover`, plus `info` on Input, Checkbox, Radio and Switch |
| 6 | Tabs | Tabs (61030-5052) | Independent |
| 7 | Message | Messages (445432-640) | Built as `ValidationMessage`, `Message` and `Toast` |
| 8 | Modal | Modal (449348-71) | Built as one `Modal` with three variants (confirmation, passive, transaction) |
| 9 | Select | Dropdown (461865-5567) | Largest and least certain; do it last |

Base UI has primitives for all of these (`checkbox`, `radio`, `switch`, `tooltip`, `popover`, `tabs`, `dialog` and `alert-dialog`, `select`). Check `node_modules/@base-ui/react/docs/react/components/` before building. For form controls, prefer `Field` so labels and messages are wired for accessibility, as Input does.

Select is built from the Dropdown and Menu pages. Pick list (448813-71), Cascade select (454253-71) and Autocomplete (460360-15099) are separate and still to do if wanted.

## 3. After each component

- Run typecheck, lint, tests and `pnpm build`, and confirm Tailwind generated every class (the skill explains how).
- Give the user the commit commands. The user commits themselves.
- Add anything learned to the skill's pitfalls list.

## 4. Small follow-ups

Do these when they fit, not first:

1. Input: decide whether to reserve space for messages, as Figma does.
2. Select has Figma's helper icon too: add `info` to it (it takes `InfoPopover` the way Input does; the label is a `peer-data-*` sibling of the trigger).
3. Registry formatting: the Input, Select, Tabs and Tooltip entries in `src/showcase/registry.ts` have awkward line breaks. A Prettier config would fix it.

## 5. After the first slice

- Components deliberately left out so far: Badge Count, Badge Tenant Type, Status and Severity indicators, Input's Count, Password, Search and Text area variants, and `_Field-Small`.
- Remove the `shadcn` runtime dependency (`shadcn/tailwind.css` import) and decide how to ship luna-ui: an npm package, a registry, or both.
- Decide whether luna-ui becomes public. Until then treat it as internal to Sophos and keep brand assets (like the Sophos AI icon) in a separate layer.
- Replace Lucide with Figma's Material-style icons where a component needs one Lucide lacks.
- Add `GLOSSARY.md` terms as new ones come up, and an ADR only for hard-to-reverse choices.
