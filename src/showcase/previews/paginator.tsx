"use client"

import { useState } from "react"

import { Paginator } from "@/components/ui/paginator"

function Example({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-label-large text-on-surface-variant">{title}</h3>
      {children}
    </div>
  )
}

/** The bars are shown as they sit in Figma: 820px wide, in a frame with a border. */
function Frame({ children }: { children: React.ReactNode }) {
  return (
    // The bar draws its own top border, so a bar that opens the frame is pulled up over the frame's.
    <div className="w-full max-w-[820px] overflow-hidden rounded-[6px] border border-border-outline-variant [&>nav:first-child]:-mt-px">
      {children}
    </div>
  )
}

/** Figma's Page property: which buttons are off. Shown with the page that gives each one, for 630 items (or 8). */
const pagesFor = (pageSize: number) => [
  { name: "First", page: 1, total: 630 },
  { name: "Mid", page: 2, total: 630 },
  { name: "Last", page: Math.ceil(630 / pageSize), total: 630 },
  { name: "Single", page: 1, total: 8 },
]

function Table() {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)
  const total = 630
  const first = (page - 1) * pageSize
  const rows = Array.from({ length: Math.min(pageSize, total - first, 6) }, (_, i) => first + i + 1)
  return (
    <Frame>
      <ul className="divide-y divide-border-outline-variant text-body-medium text-on-surface">
        {rows.map((n) => (
          <li key={n} className="px-medium py-xsmall">
            Endpoint {n}
          </li>
        ))}
        <li className="px-medium py-xsmall text-on-surface-variant">…</li>
      </ul>
      <Paginator total={total} page={page} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} />
    </Frame>
  )
}

export function PaginatorPreview() {
  return (
    <div className="space-y-8">
      <Example title="Behavior — a table footer (change the size and it goes back to page 1)">
        <Table />
      </Example>

      <div className="space-y-4">
        <h2 className="text-title-medium text-on-surface">Default — 250 per page, 630 items</h2>
        {pagesFor(250).map(({ name, page, total }) => (
          <Example key={name} title={name}>
            <Frame>
              <Paginator total={total} page={page} pageSize={250} />
            </Frame>
          </Example>
        ))}
      </div>

      <div className="space-y-4">
        <h2 className="text-title-medium text-on-surface">
          Basic — no page-size chip, 150 per page, for a modal or panel
        </h2>
        {pagesFor(150).map(({ name, page, total }) => (
          <Example key={name} title={name}>
            <Frame>
              <Paginator variant="basic" total={total} page={page} pageSize={150} />
            </Frame>
          </Example>
        ))}
      </div>

      <Example title="Pick list sizes (50, 100, 150, 250) with 150 chosen">
        <Frame>
          <Paginator total={630} defaultPageSize={150} pageSizeOptions={[50, 100, 150, 250]} />
        </Frame>
      </Example>

      <Example title="Translated (labels)">
        <Frame>
          <Paginator
            total={630}
            labels={{
              navigation: "Paginación",
              itemsPerPage: "Elementos por página:",
              first: "Primera página",
              previous: "Página anterior",
              next: "Página siguiente",
              last: "Última página",
              range: (from, to, total) => `${from}–${to} de ${total}`,
            }}
          />
        </Frame>
      </Example>

      <p className="text-body-small text-on-surface-variant">
        Not shown, as Figma&apos;s docs ask: no page numbers, no selection or results count (the table toolbar has
        them).
      </p>
    </div>
  )
}
