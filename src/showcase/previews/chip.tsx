"use client"

import { useState } from "react"

import { Chip, type CategoryTone, type ScoreTone, type SeverityTone, type StatusTone } from "@/components/ui/chip"

function Example({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-label-large text-on-surface-variant">{title}</h3>
      <div className="flex flex-wrap items-center gap-xsmall">{children}</div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <h2 className="text-title-medium text-on-surface">{title}</h2>
      {children}
    </div>
  )
}

const noop = () => {}

const categories = Array.from({ length: 12 }, (_, i) => (i + 1) as CategoryTone)
const statuses: StatusTone[] = ["info", "warning", "error", "success", "neutral"]
const severities: SeverityTone[] = ["critical", "high", "medium", "low", "info"]
const scores: { tone: ScoreTone; score: string }[] = [
  { tone: "critical", score: "10.0" },
  { tone: "high", score: "8.2" },
  { tone: "medium", score: "5.5" },
  { tone: "low", score: "3.1" },
  { tone: "minimal", score: "0.4" },
]

const capitalize = (s: string) => s[0].toUpperCase() + s.slice(1)

/** Figma's example: one filter chip per filter group, each one dismissible, sorted, with a reset. */
function Toolbar() {
  const all = ["Priority: 2 selected options", "Severity: Critical", "Status: Open", "Tenant: Acme"]
  const [shown, setShown] = useState(all)
  const [selected, setSelected] = useState<string[]>([])
  return (
    <div className="flex flex-wrap items-center gap-xsmall">
      {shown.map((label) => (
        <Chip
          key={label}
          selected={selected.includes(label)}
          onSelectedChange={(on) => setSelected((s) => (on ? [...s, label] : s.filter((x) => x !== label)))}
          onDismiss={() => setShown((s) => s.filter((x) => x !== label))}
          dismissLabel={`Remove filter: ${label.split(":")[0]}`}
        >
          {label}
        </Chip>
      ))}
      <button
        type="button"
        className="ml-xsmall cursor-pointer text-label-large text-primary underline disabled:cursor-not-allowed disabled:text-text-disabled"
        disabled={shown.length === all.length}
        onClick={() => setShown(all)}
      >
        Reset to default
      </button>
      <span className="text-body-medium text-on-surface-variant">{shown.length} filters applied</span>
    </div>
  )
}

export function ChipPreview() {
  return (
    <div className="space-y-8">
      <Example title="Behavior — a table toolbar (select one, dismiss one, then reset)">
        <Toolbar />
      </Example>

      <Section title="Filter chip">
        <Example title="Default (a plain label: no hover, focus or tab stop)">
          <Chip>Chip</Chip>
        </Example>
        <Example title="Dismissible">
          <Chip onDismiss={noop} dismissLabel="Remove filter: Chip">
            Chip
          </Chip>
        </Example>
        <Example title="Toggle (role checkbox)">
          <Chip defaultSelected={false}>Chip</Chip>
        </Example>
        <Example title="Selected">
          <Chip selected onSelectedChange={noop} onDismiss={noop} dismissLabel="Remove filter: Chip">
            Chip
          </Chip>
        </Example>
        <Example title="Selected — non-dismissible">
          <Chip selected onSelectedChange={noop}>
            Chip
          </Chip>
        </Example>
        <Example title="With a count">
          <Chip count={2} onDismiss={noop} dismissLabel="Remove filter: Chip">
            Chip
          </Chip>
        </Example>
        <Example title="Disabled">
          <Chip defaultSelected={false} disabled>
            Chip
          </Chip>
          <Chip disabled onDismiss={noop} dismissLabel="Remove filter: Chip">
            Chip
          </Chip>
        </Example>
        <Example title="Error (tab to it for the error focus ring)">
          <Chip error defaultSelected={false}>
            Chip
          </Chip>
          <Chip error onDismiss={noop} dismissLabel="Remove filter: Chip">
            Chip
          </Chip>
        </Example>
        <Example title="Small">
          <Chip size="small">Chip</Chip>
          <Chip size="small" onDismiss={noop} dismissLabel="Remove filter: Chip">
            Chip
          </Chip>
          <Chip size="small" selected onSelectedChange={noop}>
            Chip
          </Chip>
          <Chip size="small" count={2}>
            Chip
          </Chip>
        </Example>
      </Section>

      <Section title="Category chip — 12 colours, assigned in order">
        <Example title="Default">
          {categories.map((tone) => (
            <Chip key={tone} variant="category" tone={tone}>
              Category {tone}
            </Chip>
          ))}
        </Example>
        <Example title="Dismissible">
          {categories.map((tone) => (
            <Chip key={tone} variant="category" tone={tone} onDismiss={noop} dismissLabel={`Remove Category ${tone}`}>
              Category {tone}
            </Chip>
          ))}
        </Example>
        <Example title="Small">
          {categories.map((tone) => (
            <Chip key={tone} variant="category" tone={tone} size="small">
              Category {tone}
            </Chip>
          ))}
        </Example>
        <Example title="Small dismissible">
          {categories.map((tone) => (
            <Chip
              key={tone}
              variant="category"
              tone={tone}
              size="small"
              onDismiss={noop}
              dismissLabel={`Remove Category ${tone}`}
            >
              Category {tone}
            </Chip>
          ))}
        </Example>
      </Section>

      <Section title="Status chip">
        <Example title="Default">
          {statuses.map((tone) => (
            <Chip key={tone} variant="status" tone={tone}>
              {capitalize(tone)}
            </Chip>
          ))}
        </Example>
        <Example title="Dismissible">
          {statuses.map((tone) => (
            <Chip key={tone} variant="status" tone={tone} onDismiss={noop} dismissLabel={`Remove ${capitalize(tone)}`}>
              {capitalize(tone)}
            </Chip>
          ))}
        </Example>
        <Example title="Selected">
          {statuses.map((tone) => (
            <Chip key={tone} variant="status" tone={tone} selected onSelectedChange={noop}>
              {capitalize(tone)}
            </Chip>
          ))}
        </Example>
      </Section>

      <Section title="Severity chip — the shape carries the level">
        <Example title="Default">
          {severities.map((tone) => (
            <Chip key={tone} variant="severity" tone={tone}>
              {capitalize(tone)}
            </Chip>
          ))}
        </Example>
        <Example title="Dismissible">
          {severities.map((tone) => (
            <Chip
              key={tone}
              variant="severity"
              tone={tone}
              onDismiss={noop}
              dismissLabel={`Remove ${capitalize(tone)}`}
            >
              {capitalize(tone)}
            </Chip>
          ))}
        </Example>
        <Example title="Selected">
          {severities.map((tone) => (
            <Chip key={tone} variant="severity" tone={tone} selected onSelectedChange={noop}>
              {capitalize(tone)}
            </Chip>
          ))}
        </Example>
      </Section>

      <Section title="Score chip — 24px solid pill, five bands">
        <Example title="Default">
          {scores.map(({ tone, score }) => (
            <Chip key={tone} variant="score" tone={tone}>
              {score}
            </Chip>
          ))}
        </Example>
        <Example title="Selected (a toggle)">
          {scores.map(({ tone, score }) => (
            <Chip key={tone} variant="score" tone={tone} selected onSelectedChange={noop}>
              {score}
            </Chip>
          ))}
        </Example>
      </Section>

      <p className="text-body-small text-on-surface-variant">
        Not shown, as Figma&apos;s docs ask: a record&apos;s label such as <code>env : prod</code> is a Tag, not a chip;
        and Clear all and Copy all belong to the container.
      </p>
    </div>
  )
}
