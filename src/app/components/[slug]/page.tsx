import { notFound } from "next/navigation"
import { Suspense } from "react"

import { previews } from "@/showcase/previews"
import { components, figmaPageUrl, getComponent } from "@/showcase/registry"

export function generateStaticParams() {
  return components.map((c) => ({ slug: c.slug }))
}

type Params = PageProps<"/components/[slug]">["params"]

// Reading `params` happens below the Suspense boundary so the page shell stays static.
export default function ComponentPage({ params }: PageProps<"/components/[slug]">) {
  return (
    <Suspense fallback={<p className="text-body-medium text-on-surface-variant">Loading…</p>}>
      <ComponentDetails params={params} />
    </Suspense>
  )
}

async function ComponentDetails({ params }: { params: Params }) {
  const { slug } = await params
  const component = getComponent(slug)
  if (!component) notFound()
  const Preview = previews[component.slug]

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <h1 className="text-headline-large">{component.name}</h1>
        <p className="text-body-large text-on-surface-variant">
          Implements the{" "}
          <a
            href={figmaPageUrl(component)}
            target="_blank"
            rel="noreferrer"
            className="text-primary underline underline-offset-4"
          >
            {component.figmaPage}
          </a>{" "}
          page of the Luna Figma file.
        </p>
        <p className="inline-block rounded-full bg-surface-container px-3 py-1 text-label-small uppercase">
          {component.status}
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-title-large">Preview</h2>
        {Preview ? (
          <div className="rounded-md border bg-surface-container-low p-6">
            <Preview />
          </div>
        ) : (
          <div className="flex min-h-40 items-center justify-center rounded-md border border-dashed text-body-medium text-on-surface-variant">
            Not built yet.
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-title-large">Figma variants</h2>
        {component.figmaSets.length === 0 ? (
          <p className="text-body-medium text-on-surface-variant">
            Variant properties still have to be read from the Figma page.
          </p>
        ) : (
          component.figmaSets.map((set) => (
            <div key={set.name} className="overflow-hidden rounded-md border">
              <h3 className="bg-surface-container px-4 py-2 text-title-small">
                <code>{set.name}</code>
              </h3>
              <table className="w-full text-left text-body-small">
                <thead className="text-on-surface-variant">
                  <tr>
                    <th className="px-4 py-2 font-medium">Property</th>
                    <th className="px-4 py-2 font-medium">Values</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {set.props.map((prop) => (
                    <tr key={prop.name}>
                      <td className="px-4 py-2">{prop.name}</td>
                      <td className="px-4 py-2">{prop.values.length ? prop.values.join(", ") : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))
        )}
      </section>

      {component.notes && (
        <section className="space-y-3">
          <h2 className="text-title-large">Notes on Figma</h2>
          <ul className="list-disc space-y-1 pl-5 text-body-medium text-on-surface-variant">
            {component.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
