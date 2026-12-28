# luna-ui

React/Next.js implementation of Luna (Fusion), the design system in `🌘 Luna Fusion.fig` (version 2.0). Read `GLOSSARY.md` for the vocabulary and `docs/adr/` for hard-to-reverse decisions. `AGENTS.md` applies too: read `node_modules/next/dist/docs/` before writing Next.js code.

## Decisions

- **Figma wins** when it disagrees with the code, for now. Build from Luna 2.0; ignore the 2.1 exploration.
- **Scope of v1:** tokens plus 12 components: Button, Badge, Checkbox, Radio, Switch, Input, Select, Tabs, Tooltip, Popover, Modal, Message. List and Figma page IDs are in `src/showcase/registry.ts`.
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
- `src/components/ui/`: luna-ui components (the deliverable).
- `src/showcase/`: the Showcase shell (registry, sidebar, Mode toggle). `src/app/`: Showcase pages.
- `scripts/`: the `.fig` decoder and the token extractor.

## Known gaps and next steps

- Built: Button, Badge, Input (the user compares each against Figma by hand). The other 9 are `planned` in the registry.
- Several Figma variant values in the registry are empty and must be read from Figma before building each component; `pnpm spec` gives them.
- Components list where they differ from Figma in `notes` in `src/showcase/registry.ts`, shown on each Showcase page.
- Each component gets a hand-written Showcase page: live example per variant, a link to its Figma page, and a manual comparison against Figma.
- Before the npm package: drop the `shadcn` runtime dependency (`shadcn/tailwind.css` import), and keep the `cn` dependency in mind.
