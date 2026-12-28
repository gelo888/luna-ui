const colorRoles = [
  "background",
  "surface",
  "surface-container",
  "primary",
  "on-primary",
  "primary-container",
  "on-primary-container",
  "error",
  "outline",
  "outline-variant",
]

// Full class names so Tailwind can see them.
const typeStyles = [
  ["Display Large", "text-display-large"],
  ["Headline Large", "text-headline-large"],
  ["Headline Small", "text-headline-small"],
  ["Title Large", "text-title-large"],
  ["Title Medium", "text-title-medium"],
  ["Body Large", "text-body-large"],
  ["Body Medium", "text-body-medium"],
  ["Body Small", "text-body-small"],
  ["Label Large", "text-label-large"],
  ["Label Small", "text-label-small"],
  ["Mono", "text-mono font-mono"],
] as const

export default function Foundations() {
  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <h1 className="text-headline-large">Colors &amp; type</h1>
        <p className="text-body-large text-on-surface-variant">
          Semantic tokens from Luna, generated from Figma. Switch the Mode in the header to see the
          dark values.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-title-large">Color roles</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {colorRoles.map((role) => (
            <li key={role} className="overflow-hidden rounded-md border">
              <div className="h-14" style={{ background: `var(--color-${role})` }} />
              <code className="block px-3 py-2 text-mono">--color-{role}</code>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-title-large">Type scale</h2>
        <ul className="divide-y rounded-md border">
          {typeStyles.map(([label, className]) => (
            <li key={label} className="flex items-baseline justify-between gap-4 px-4 py-3">
              <span className={className}>{label}</span>
              <code className="shrink-0 text-mono text-on-surface-variant">{className.split(" ")[0]}</code>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
