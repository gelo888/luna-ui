# Base UI over Radix UI as the primitive layer

luna-ui builds its interactive components on Base UI (`@base-ui/react`), not Radix UI. Base UI is shadcn's default for new projects, is actively maintained by MUI, and covers more of Luna's form controls than Radix, with a single dependency for the future npm package.

## Consequences

- Switching primitives later means rewriting every interactive component, so consumers import only luna-ui components and never primitives directly.
- Most older shadcn examples online assume Radix (`asChild`); Base UI uses a `render` prop for composition.
- shadcn is still used once to scaffold the repo, but components must not depend on the shadcn CLI, so luna-ui can later ship as its own npm package.
