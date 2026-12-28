# luna-ui

React components for **Luna** (also called Luna Fusion), the design system in the Figma file `🌘 Luna Fusion` (version 2.0). The Figma file is the source of truth: when it and the code disagree, Figma wins.

This repo is a Next.js app with two jobs: the components live in `src/components/ui/`, and the **Showcase** renders every component with its variants. The components are built on [Base UI](https://base-ui.com) and styled with Tailwind CSS v4, using tokens generated from Figma.

## Requirements

- Node 24 or newer (the scripts use its built-in zstd and TypeScript support)
- pnpm
- The Figma file, saved in the repo root as `🌘 Luna Fusion.fig`. It is 58 MB and git-ignored. `pnpm tokens` and `pnpm spec` read it.

## Getting started

```bash
pnpm install
pnpm dev        # http://localhost:3000, the Showcase
```

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` / `pnpm build` | Run or build the Showcase |
| `pnpm test` | Component and script tests (Vitest, Testing Library) |
| `pnpm lint` / `pnpm typecheck` | ESLint and TypeScript |
| `pnpm tokens` | Regenerate `src/styles/tokens.css` from the `.fig` file. Never edit that file by hand |
| `pnpm spec <page>` | Write a compact Figma spec for a page to `.figma-specs/`. `pnpm spec --list` shows the pages |

## Structure

```
src/components/ui/     the components (the deliverable), with tests
src/showcase/          Showcase shell: registry, previews, sidebar, Mode toggle
src/app/               Showcase pages
src/styles/tokens.css  generated design tokens
scripts/               the .fig decoder, pnpm tokens, pnpm spec
docs/adr/              decisions that are hard to reverse
.claude/skills/        the build workflow for a component
```

## How tokens work

Figma has two token layers. **Primitives** are raw values and are emitted as `--primitive-*` variables. **Semantic tokens** are named by role and swap between the `light` and `dark` Modes. Components use Semantic tokens only, through Tailwind utilities such as `bg-primary`, `text-on-surface` and `px-medium`.

## Status

The first slice is 12 components. Built: Button, Badge, Input. Still to build: Checkbox, Radio, Switch, Select, Tabs, Tooltip, Popover, Modal, Message. Each Showcase page lists where its component differs from Figma.

## Adding a component

See `.claude/skills/luna-component/SKILL.md`. In short: run `pnpm spec <page>`, settle the scope questions, build with tests, add a Showcase preview and registry notes, then check typecheck, lint, tests and the build.

## More

- `GLOSSARY.md`: the project vocabulary
- `CLAUDE.md`: decisions and conventions for coding agents
- `docs/adr/`: architecture decisions
- `docs/next-steps.md`: the plan for what to build next
