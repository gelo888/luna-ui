---
name: luna-component
description: Build a luna-ui component from the Luna Figma file. Use when the user says "start on <Component>", "build <Component>", "next component", or asks to add or change a component in luna-ui.
---

# Build a luna-ui component

Figma wins over the code. Read `CLAUDE.md` and `GLOSSARY.md` first for the settled decisions. Work in this order, and do not skip the scope questions.

## 1. Get the spec (cheap, do not use a sub-agent for this)

```bash
pnpm spec <page>            # by name ("Buttons") or node id; the page is in src/showcase/registry.ts
pnpm spec --list            # all pages
```

It writes `.figma-specs/<page>.md`. Read that file with Read, in parts if it is long. Options: `--only <set>`, `--variant "Size=Small"` (full trees), `--raw`, `--internal`, `--public-only`.

How to read it:
- `VAR[token]` is a bound token. Its light and dark values are in the table at the end. Cached colors are unreliable, so trust the token.
- `(unbound)` is a literal value with no token.
- `⚠` means a text node stores numbers that disagree with its text style. Usually trust the style, but check first: if the stored numbers match another Luna text style exactly (Checkbox's label stores label/large, its description body/small), the style id is probably stale. Then make it a scope question, do not decide alone.
- `HIDDEN` plus `props{VISIBLE→Label}` is a node switched by a boolean component property. It is expanded, so its text styles and spacing are visible. Check the property's default in "Component properties", because the variant itself is drawn with the toggle off.
- Each set shows one base variant in full, then each other combination as a diff, then each State as a diff of its own combination.
- Only `L2-` sets are public. `_` sets are internal, `.` sets are hidden or legacy. Internal state groups (like `_Field`) still matter, because public components can be built from them.
- "Example frames on the page" outlines what the page shows besides its component sets: frames such as States, Sizes, Behavior and Examples, with the components each one places. **Read it before asking scope questions.** It is where states that live in an internal set (Search's Hover, Focus and Disabled are `_Field-Small`) and behavior (Search's "Focused with results menu") show up; the sets and the docs alone missed both. Then read the named instances with `--only` or `--internal`.
- The page's documentation text is at the end. Figma's docs sometimes contradict its tokens (for example a width range). Tokens win; record the contradiction in the registry notes.

After you change the script, regenerate the spec and re-read all of it, not only the part you fixed. Checkbox's Disabled diffs were read before the toggled label was expanded, and the missing label dimming then went into a scope question as fact.

A page with many sets can be huge: the whole Cards page is 328 KB. Run `pnpm spec <page> --only <set>` for the public set first (`--only L2-Card` is 660 lines), and read the sizes the script prints before opening the file. A removed subtree is one line (`- root/Content#0 (and 47 nodes below it)`), `sides(T0 R0 B1 L0)` means the stroke is on some sides only, and a gradient fill prints its stops. Figma docs call some sets "variants" of another set (Stats card is a variant of Card in the docs but its own set): ask which to build.

If the script misses something, extend `scripts/lib/figma-tree.mts`; do not start a fresh extraction.

## 2. Ask the scope questions (one round, with recommended answers)

Use the numbered format from the grilling skill. Always cover:
- Which Figma sets belong in this one component (one component per family, with `variant`). Which are separate components or left for later.
- Sizes: use Figma's names and values. Include a size that exists in the file even if the docs omit it.
- What is left out for now, and why (brand assets, things that need components not built yet).
- Who owns labels, messages and icons.
- Any state Figma designs for only some variants (for example Loading), and whether the prop is allowed elsewhere.

Wait for the answers before writing code.

## 3. Build

Files:
- `src/components/ui/<name>.tsx` and `<name>.test.tsx`
- `src/showcase/previews/<name>.tsx`, registered in `src/showcase/previews.tsx`
- Update the registry entry in `src/showcase/registry.ts`: real `figmaSets`, `notes` (every difference from Figma and every ambiguity), `status: "built"`

Conventions:
- Base UI primitives (`@base-ui/react`). Check `node_modules/@base-ui/react/docs/react/components/<name>.md` for the API. Prefer `Field` for form controls so labels and messages are wired for accessibility.
- `cva` for variants. A `variant` prop for Figma's "Type". `size` uses Figma's values. Hover, Pressed, Focus and Disabled are CSS or ARIA states, not props.
- Semantic tokens only, never Primitives. Use Luna's named spacing (`px-xsmall`, `gap-xxsmall`), radius (`rounded-xs|sm|md|lg` = `corner/*`) and type (`text-label-large`). Check a token exists with `grep -- "--color-x" src/styles/tokens.css`.
- Set `data-slot`, `data-variant` and `data-size`. Merge `className` through `cn`.
- Consumers import luna-ui components, never primitives.

## 4. Pitfalls we already hit

- Never write `outline-none` next to `focus-visible:outline-2`. In Tailwind v4 it sets `--tw-outline-style: none` and the ring disappears. Use `focus-visible:outline-solid`.
- Write class names in full. Tailwind cannot see classes built from template strings.
- Do not put `antialiased` on `<html>`. It makes text on macOS thinner than Figma.
- Hover and pressed overlays on a filled button are a second translucent fill. Paint them as `bg-[linear-gradient(var(--color-x),var(--color-x))]` over the base color.
- Focus rings differ per component. Button is 2px outside with a 2px gap. Input is a 3px inside border. Read the spec for each one.
- Form controls: `Field.Root` > `Field.Label` wrapping the Base UI control and the label text, then `Field.Description`. Make the label a Tailwind `group` so hovering the label drives the control's hover style.
- Checkbox, Radio and Switch share `src/components/ui/control-field.tsx` (internal, not exported): the label row, the dimmed label and description, and the indented description. A new control of this kind passes its Base UI control as `control` and styles it with `group-hover/control:` and `group-active/control:`.
- `absolute` insets count from the padding box, which is inside the border. For a halo that sits 3px outside a control with a 1.5px border, use `-inset-[4.5px]` (or `-inset-1.25` while the border is 2px). Checkbox and Radio first shipped with `-inset-[3px]` and a ring 1.5px too close.
- Tailwind v4 only generates spacing utilities for multiples of 0.25, and drops the rest without any error: `-inset-1.125` or `left-0.375` produce no CSS. Use `-inset-[4.5px]` for those. A canonical-class warning is only right when the number is a multiple of 0.25 (`-inset-[5px]` -> `-inset-1.25`). Always confirm the class in `.next/static/chunks/*.css`.
- To thicken a stroke on hover without moving what is inside, keep the border at its width and add `shadow-[inset_0_0_0_0.5px_var(--color-x)]`, as Input does.
- An overlay (Figma's `state-layer`) that must also cover a thumb or icon is an `after:` pseudo-element with a translucent `bg-*`; the `bg-[linear-gradient(...)]` trick only covers the element's own background. In the built CSS, `group-hover` rules come before `group-active`, so pressed overrides hover.
- A component whose own states are not the same as a skeleton's: Figma's skeleton instances can override the fill with a hard-coded gradient. Compare with the component the instance comes from (`_Skeleton`) and use its token-bound definition if the override has no dark mode.
- A whole-card button is `div role="button" tabIndex={0} aria-pressed`, with Enter and Space handled only when `event.target === event.currentTarget`, so keys inside it still work. In tests, `userEvent.type` clicks first, and the click bubbles to the card.
- Base UI Tooltip: wrap with `<Tooltip.Trigger render={child} delay closeDelay />` (its hover delay defaults to 600ms with no close delay). It sets no `role="tooltip"` and no `aria-describedby`, so a design that asks for them (Figma's does) needs them added by hand. Base UI docs and Figma docs can disagree on a pattern (info icons): record both in the registry note and ask.
- When Figma's docs and the file disagree (Container: docs say a drop shadow and no border, the file has a border and a transparent shadow), do not pick silently: it goes in a scope question. Luna's elevation tokens (`--effect-elevation-level-1-*`, `--color-effect-drop-shadow`) exist even when no node applies them. `radius/*` tokens are ignored by `pnpm tokens` (older scale), so a node bound to one (6px) needs an arbitrary value.
- A field-shaped component (Select) shares Input's look: `Field.Root` with `group/field`, the 3px inside border as `border` plus an inset shadow, the floating label. The label is a sibling after the trigger, so it floats with `peer-data-filled:`, `peer-data-focused:` and `peer-data-popup-open:` (the trigger loses focus to the open menu). Probe which `data-*` attributes Base UI puts on the trigger per state before writing selectors.
- A public Figma component can be only half of a pattern: Dropdown's page has the fields, and the menu they open is `L2-Input-Menu` on the Menu page. Run `pnpm spec --list`, and search set names (`menu`, `option`) before asking, and use `pnpm spec <page> --internal --only <set>` for loose internal parts.
- Base UI Select: pass `items` (`{ value, label }[]`) so the closed field can show the chosen label; `alignItemWithTrigger={false}` for a menu below the field; `modal` locks page scroll by default. A Separator is `role="presentation"`, and an empty popup is never positioned in jsdom, so test its text with `toBeInTheDocument`.
- Radio groups: `Field.Root` > Base UI `RadioGroup`, and each radio is a `Field.Item` (not a `Field.Root`) with its `Field.Label` and `Field.Description`. The label and description get `data-disabled` from the field, so `group-data-disabled/x:` and `data-disabled:` work for dimming them.
- Base UI Checkbox: indeterminate is a boolean `indeterminate` prop, not `checked="indeterminate"`. An indeterminate box has `data-indeterminate` and neither `data-checked` nor `data-unchecked`. Probe the attributes of each state before writing the selectors.
- `not-data-disabled:` and `not-data-unchecked:` work in Tailwind v4 and stack with `group-hover/x:` and `after:`. An outside stroke on a Figma node (like Checkbox's halo) is an `after:` pseudo-element with `-inset-[n]`, a border and a radius that is the Figma radius plus the stroke.
- `pnpm spec` does not print x/y of an `ABSOLUTE` node, so its position is a guess (Checkbox's halo was assumed centered). Say so in the registry notes.
- When awaiting `params` in a page, do it below a `<Suspense>` boundary.
- Before writing Next.js code, read the relevant guide in `node_modules/next/dist/docs/`.
- Testing Library cleanup is registered in `vitest.setup.ts`. Test behavior and accessibility (name, description, `aria-*`), not class names.
- When a second component shares a look with a built one, move the shared classes into an internal file (`control-field.tsx` for Checkbox, Radio and Switch; `menu-parts.tsx` for Select and Menu) and have both import it. Base UI's parts set different state attributes for the same idea (Select `data-selected`, Menu `data-checked`), so shared classes use a custom variant defined in `globals.css` (`chosen:`, `group-chosen/item:`). shadcn's stylesheet already defines `data-checked:` and `data-disabled:` as presence matches, and a broken `data-selected:`.
- Opening a Base UI Menu with the keyboard focuses its first item, so a test presses Enter, not ArrowDown then Enter.

## 5. Verify

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm build
```

Then confirm Tailwind generated every class the component uses by searching `.next/static/chunks/*.css`. State-prefixed classes appear escaped, for example `.group-data-focused\/field\:border-primary`.

A class existing in the CSS is not enough: check what its selector matches. Tailwind v4 compiles `data-selected:` to `[data-selected="true"]`, which never matches Base UI's `data-selected=""`, so the selected state silently did nothing (Select, multiple). Use `data-[selected]:` for presence. To find every attribute that only matches `"true"`, take the stylesheet the page loads (`curl` the `/_next/static/chunks/*.css` URL in the page's HTML from the running dev server) and search for `[data-x="true"]` rules that lack a `:not([data-x="false"])` partner. In the check on 2026-12-28 only `data-selected` was affected; `data-checked`, `data-disabled`, `data-highlighted` and the others were fine.

Look at the component rendered, not only in tests, when a state depends on CSS. A dev server may already be running on port 3000 (`pnpm dev` then says so): use it. Add a temporary page under `src/app/` that renders the component open or in the state to check, then `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --window-size=900,520 --virtual-time-budget=8000 --screenshot=<scratchpad>/x.png http://localhost:3000/<page>` and Read the PNG. `--dump-dom` prints the real DOM. To check what happens after typing or clicking, drive Chrome over its debugging port instead: start it with `--headless=new --remote-debugging-port=9333 --user-data-dir=<tmp>`, list the targets at `http://127.0.0.1:9333/json`, open the page's `webSocketDebuggerUrl` with Node's built-in `WebSocket`, and send `Page.navigate`, `Runtime.evaluate` (focus the element), `Input.insertText` one character at a time, then `Page.captureScreenshot`. Search's results menu was checked this way. Delete the page afterwards.

## 6. Report

Give the user: the API with examples, where it differs from Figma, what to check on screen (they compare against Figma by hand), and the git commands. The user commits themselves, so do not run `git commit`.
