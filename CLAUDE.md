# luna-ui

React/Next.js implementation of Luna (Fusion), the design system in `🌘 Luna Fusion.fig` (version 2.0). Read `GLOSSARY.md` for the vocabulary and `docs/adr/` for hard-to-reverse decisions. `AGENTS.md` applies too: read `node_modules/next/dist/docs/` before writing Next.js code.

## Decisions

- **Figma wins** when it disagrees with the code, for now. Build from Luna 2.0; ignore the 2.1 exploration.
- **Scope of v1:** tokens plus 12 components: Button, Badge, Checkbox, Radio, Switch, Input, Select, Tabs, Tooltip, Popover, Modal, Message. List and Figma page IDs are in `src/showcase/registry.ts`. Card was added after the first slice, on request, and sits at the end of the registry.
- **Only public components:** Figma sets prefixed `L2-`. Ignore `_` (internal) and `.`/`._` (hidden or legacy) sets, the Internal Only Canvas, Archive, `ref-` pages and the Material 3 collections.
- **One component per family** with a `variant` prop (Figma's "Type"). Use `size` where Figma has a Size property, with Figma's values. Hover, Pressed, Focus and Disabled are CSS or ARIA states, not props. Loading is the only state that is a prop.
- **Primitives:** Base UI (`@base-ui/react`), not Radix. Consumers import luna-ui components, never primitives. See ADR 0001.
- **Tokens:** components use Semantic tokens only, never Primitives. Semantic tokens keep Luna's names (lowercased, `/` and spaces become `-`). Components use `corner/*`, not `radius/*`.
- **Icons:** Lucide for now. The Figma file uses Material-style icons, so expect a mismatch.
- **Mode:** `light` and `dark`. It follows the OS by default, with a manual toggle in the Showcase.
- **Distribution:** shadcn was used once to scaffold. Components must not depend on the shadcn CLI, because the plan is to ship luna-ui as its own npm package later (a registry is also an option). Not for v1.
- **Visibility:** treat as internal to Sophos until a public release is decided. Keep brand assets in a separate layer.

## Commands

- `pnpm tokens`: regenerate `src/styles/tokens.css` from the `.fig` file. Never hand-edit that file.
- `pnpm spec <page>`: write a compact Figma spec for a page to `.figma-specs/` (git-ignored). Use it, not a sub-agent, to read component specs. `pnpm spec --list` shows the pages. To build a component, use the `luna-component` skill (`.claude/skills/luna-component/`).
- `pnpm dev`, `pnpm build`, `pnpm lint`, `pnpm typecheck`, `pnpm test`.

The `.fig` file is git-ignored (58 MB). It is the design source and must be in the repo root for `pnpm tokens`.

## Layout

- `src/styles/tokens.css`: generated tokens. `src/app/globals.css`: hand-written mapping to Tailwind.
- `src/components/ui/`: luna-ui components (the deliverable), each with a `.test.tsx`.
- `src/showcase/`: the Showcase shell (registry, previews, sidebar, Mode toggle). `src/app/`: Showcase pages.
- `scripts/`: `lib/fig.mts` decodes the `.fig` file, `lib/variables.mts` reads tokens, `lib/figma-tree.mts` resolves variants, `extract-tokens.mts` is `pnpm tokens`, `spec.mts` is `pnpm spec`. They need Node 24.
- `.claude/skills/luna-component/`: the build workflow for a component.
- `docs/next-steps.md`: the plan for the next session.

## Settled component decisions

- **Button:** variants primary, secondary, tertiary, destructive, icon; sizes `default` and `small`; `dropdown` prop; a leading icon is a child. `loading` is only accepted on primary and destructive.
- **Badge:** one component for Figma's Semantic and Feature Preview sets (9 variants), sizes `default`, `small`, `extra-small`, uppercase through CSS, read-only `<span>`. Left for later: Count, Tenant Type, Status and Severity indicators, the Sophos AI icon.
- **Input:** `label` is required and floats; helper text, error and success are props (built on Base UI `Field`); no separate Field wrapper. Left for later: Count input, Password, Text area, the small 32px field, the helper icon (needs Tooltip), the clear button.
- **Checkbox:** `label` is required and `description` is optional, both props (built on Base UI `Field`); `indeterminate` is a boolean prop; no `variant` or `size`. Text follows Figma's stored numbers (label/large, body/small), not the stale style ids. Focus is Button's ring because Figma has no Focus variant. Left for later: the info icon (needs Tooltip) and checkbox groups.
- **Radio:** `RadioGroup` plus `Radio` (not in Figma, which designs one radio); `Radio` takes `label` (required) and `description`, as Checkbox does. Group label and error message are left for later; the group is named with `aria-label`. The group's 8px gap is a guess. Disabled dims the circle, label and description, as Checkbox does.
- **Switch:** `label` is required and `description` is optional, as in Checkbox. Pressed is built as `:active`. The thumb's 3px inset is an assumption (the spec does not print its position). The 150ms thumb slide and the eased track fill and stroke are luna-ui's own, because Figma has no motion; they are off for reduced motion. Checkbox, Radio and Switch share `src/components/ui/control-field.tsx` (internal).
- **Card:** one `Card` with props (`title` required, `titleLink`, `description`, `media`, `leading`, `badge`, `trailing`, `tags`, `moveIcon`, `children` as one or two bodies, `divider`, `footer`), `variant` `card` or `list-card`, `interactive` and `selected`, `loading`. Built from `L2-Card` only. `CardList` (own file) makes cards with `id` and `moveIcon` reorderable: native drag and drop plus Alt+arrow keys, `onReorder(ids)`, no library, no touch. Left for later: the Stats card (its own set), Nested and Collapsed/Expanded, the footer's help icon, and Key-Value, Status Indicator and Tag (the previews fake them with plain markup). The skeleton uses `_Skeleton`'s token-bound fill, not the card's hard-coded white gradient.
- **Tooltip:** `<Tooltip content side>` wraps one focusable element; no provider, no arrow, no variant or size. 300ms open delay, 100ms close delay, instant on keyboard focus, Esc closes. luna-ui adds `role="tooltip"` and `aria-describedby`, which Base UI does not set. The 100ms fade and the 320px maximum width are luna-ui's own. Left for later: the `info` prop on Input, Checkbox, Radio and Switch (Base UI says a hover-opened info icon should be a Popover with `openOnHover`; Figma says Tooltip or Popover, so decide once Popover exists).
- **Container:** added after the first slice, on request. `<Container title variant="filled|surface" bordered collapsible defaultCollapsed collapsed onCollapsedChange>`; nesting is automatic (React context, any depth). Filled follows Figma's docs, not the file: a drop shadow from the elevation-level-1 tokens and no border (`bordered` adds one); surface is flat and bordered. The 6px radius comes from the older `radius/*` scale (no `corner/*` equivalent), written `rounded-[6px]`. The 24px content gap is used for both variants (Figma's surface 10px looks like a leftover). Nested containers can collapse, though Figma's nested variants lack the toggle.
- **Select:** built from Figma's Dropdown page (`L2-Dropdown`, `L2-Dropdown-Small`) and the Menu page's `L2-Input-Menu`; the name stays Select. `size` `default` (40px, floating `label`, same messages as Input) or `small` (32px, `aria-label`, `placeholder`, `leadingIcon`, `clearable`). Options are an `options` array (options, `{ type: "section" }`, `{ type: "separator" }`), values are strings. `multiple` shows the label or "n selected" (`formatSelected`). The menu is built in, opens below the field at its width, and has an elevation-level-2 shadow that Figma does not draw. Left for later: the menu's search field (Autocomplete's job), matched-text highlight, sub-menu chevron, skeleton rows, helper icon.
- **Menu:** added after Select, on request. An action menu that opens from any trigger (Figma's `L2-Input-Menu`), built on Base UI Menu as compound parts: `Menu`, `MenuTrigger` (a secondary Button with a chevron unless `render` gives another element), `MenuContent` (280px, below and aligned to the start), `MenuItem` (label as the child; `subtitle`, `count`, `icon`, `disabled`, `onClick`), `MenuCheckboxItem` (Figma's Multiple type), `MenuRadioGroup` with `MenuRadioItem` (Figma's Single type), `MenuGroup label` and `MenuSeparator`. Select and Menu share the panel and row styles in `menu-parts.tsx` (internal) and the `chosen:` variant in globals.css (matches `data-selected` and `data-checked`). Left for later: sub-menus, the search field, link rows, a destructive row.
- **Search:** added after Menu, on request. `<Search aria-label size="default|small" variant="default|compact" loading matchCount clearLabel onSearch debounce minLength>`, built on Base UI Input. `onSearch(value)` follows the docs: after `minLength` characters (3) and `debounce` ms (500), and with "" at once when cleared or below the minimum; never twice in a row with the same value. The compact variant is the older `L2-Search_Field`, which Figma says to keep separate; it is a variant only because it was chosen on request. Loading shows the spinner at the end and keeps the magnifier visible, on request; Figma hides the magnifier while loading. The tooltip listing searchable fields is the screen's job (wrap in Tooltip). Optional `results` (with `onResultSelect`, `emptyText`) opens Figma's results menu under the field (Base UI Autocomplete with its filtering off, matched text in semi bold, Menu's panel and rows); choosing a result fills the field and does not call `onSearch`. Disabled changes only border and text colors, as `_Field-Small` does. Left for later: nothing designed.

## Open items

- The user compares each built component against Figma by hand. Confirmed so far: Button (focus ring and label weight), Badge, Input, Checkbox, Radio and Switch (focus ring and halo). Search, Menu, Select, Container, Tooltip, Card and CardList are built but not yet checked (Search: the 40, 32 and compact sizes, the clear button, the spinner, focus and the match count; Menu: the panel position and width, the shadow, the default trigger, an icon-button trigger, checkbox and radio rows, long labels; Select: the menu position and width, the shadow, the floating label while open, the empty row in a real browser; Container: the filled shadow, the 6px radius, the chevron direction; Tooltip: timing, position, the fade). Card and CardList: dragging and the drop line, Alt+arrow reordering, header spacing, the rule under the header, the selected ring, the skeleton and its shimmer, and the 48px media slot. Each new component needs the same check.
- Input reserves no space for messages, while Figma does; ask whether to reserve it.
- Tailwind's default type scale (`text-sm`) is still available; Luna's styles are `text-body-medium` and so on.
- Before the npm package: drop the `shadcn` runtime dependency (the `shadcn/tailwind.css` import), and keep the `cn` dependency in mind.
- Pick list, Cascade select and Autocomplete are separate Figma pages and are not Select.
