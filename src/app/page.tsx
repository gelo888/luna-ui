import Link from "next/link"

import { components, FIGMA_FILE_URL } from "@/showcase/registry"

export default function Home() {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-headline-large">luna-ui</h1>
        <p className="text-body-large text-on-surface-variant">
          React components for Luna, the design system in the 🌘 Luna Fusion Figma file (version 2.0).
          Figma is the source of truth; every page below links to the Figma page it implements.
        </p>
        <p className="text-body-medium">
          <a
            href={FIGMA_FILE_URL}
            target="_blank"
            rel="noreferrer"
            className="text-primary underline underline-offset-4"
          >
            Open the Luna Fusion file in Figma
          </a>
        </p>
      </header>
      <section className="space-y-3">
        <h2 className="text-title-large">First slice</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {components.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/components/${c.slug}`}
                className="block rounded-md border bg-surface-container-low p-4 outline-none hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="text-title-small">{c.name}</span>
                <span className="block text-body-small text-on-surface-variant">
                  Figma page: {c.figmaPage} · {c.status}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
