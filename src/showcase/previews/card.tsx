"use client"

import { Bot, Plug } from "lucide-react"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { CardList } from "@/components/ui/card-list"

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-label-large text-on-surface-variant">{title}</h3>
      {/* Figma: a grid with 320px minimum columns and a 16px gap. */}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] items-start gap-4">{children}</div>
    </div>
  )
}

/** Plain key-value rows. Key-Value is its own component in Figma and is not built yet. */
function Pairs({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="flex flex-col gap-xsmall text-body-medium">
      {rows.map(([key, value]) => (
        <div key={key} className="flex gap-large">
          <dt className="w-24 shrink-0 text-on-surface-variant">{key}</dt>
          <dd className="min-w-0 flex-1 truncate">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

const prompts = [
  { id: "summarize", title: "Summarize this page", description: "Condenses long pages into five bullet points." },
  { id: "reply", title: "Draft a reply" },
  { id: "explain", title: "Explain this alert" },
  { id: "translate", title: "Translate to French" },
]

/** You own the order: CardList reports the new one, and you render the cards in it. */
function ReorderableList() {
  const [order, setOrder] = useState(prompts.map((p) => p.id))
  const [selected, setSelected] = useState("summarize")
  return (
    <CardList aria-label="Saved prompts" onReorder={setOrder}>
      {order.map((id) => {
        const prompt = prompts.find((p) => p.id === id)!
        return (
          <Card
            key={id}
            id={id}
            variant="list-card"
            moveIcon
            leading={<Bot />}
            title={prompt.title}
            description={prompt.description}
            selected={selected === id}
            onClick={() => setSelected(id)}
          />
        )
      })}
    </CardList>
  )
}

export function CardPreview() {
  return (
    <div className="space-y-8">
      <Section title="Card: header and one body">
        <Card title="Card title" description="Supporting text under the title.">
          <Pairs rows={[["Owner", "Platform team"], ["Region", "eu-west-1"], ["Created", "12 Mar 2026"]]} />
        </Card>
        <Card title="Header only" description="No content, so no rule under the header." />
      </Section>

      <Section title="Header slots: leading, title link, badge, trailing, tags, media">
        <Card
          title={<a href="#slack">Slack</a>}
          titleLink
          leading={<Plug />}
          badge={<Badge size="small" variant="neutral">3</Badge>}
          trailing={<Badge variant="positive">Active</Badge>}
          description="Send alerts to a channel."
          tags={<Badge size="small" variant="informative">chat</Badge>}
        >
          <Pairs rows={[["Workspace", "sophos"], ["Channel", "#alerts"]]} />
        </Card>
        <Card
          title="With media"
          media={<Bot className="size-8" />}
          description="A 48px media slot sits beside the description, which clamps to three lines. Longer text is cut off here, so the card keeps its shape."
        />
        <Card title="A very long title that never wraps because the title truncates with an ellipsis" trailing={<Badge variant="caution">Caution</Badge>}>
          <p className="text-body-medium">The title stays on one line.</p>
        </Card>
      </Section>

      <Section title="Two bodies, divider and footer">
        <Card
          title="Two bodies"
          divider
          footer={
            <>
              <Button variant="secondary">Cancel</Button>
              <Button>Save</Button>
            </>
          }
        >
          <Pairs rows={[["Plan", "Pro"], ["Seats", "25"]]} />
          <p className="text-body-medium">Billing changes apply from the next cycle.</p>
        </Card>
        <Card title="Single footer action" footer={<Button>Open</Button>}>
          <p className="text-body-medium">Footer actions are right-aligned, even a single one.</p>
        </Card>
      </Section>

      <Section title="List card in a CardList: drag a card by its handle to reorder, or focus one and press Alt with the up or down arrow. Enter or Space selects.">
        <ReorderableList />
      </Section>

      <Section title="Interactive card, selected, and dragging (data-dragging)">
        <Card title="Interactive" interactive onClick={() => {}}>
          <p className="text-body-medium">Hover for the fill; press Enter or Space.</p>
        </Card>
        <Card title="Selected" interactive selected onClick={() => {}}>
          <p className="text-body-medium">A 2px primary border.</p>
        </Card>
        <Card title="Dragging" data-dragging="" interactive onClick={() => {}}>
          <p className="text-body-medium">The look of a card being dragged: CardList sets `data-dragging`.</p>
        </Card>
      </Section>

      <Section title="Loading (skeleton bars, no spinner)">
        <Card title="Loading" loading />
        <Card variant="list-card" title="Loading" loading />
      </Section>
    </div>
  )
}
