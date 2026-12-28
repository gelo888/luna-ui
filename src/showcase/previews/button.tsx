import { Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-label-large text-on-surface-variant">{title}</h3>
      <div className="flex flex-wrap items-center gap-4">{children}</div>
    </div>
  )
}

export function ButtonPreview() {
  return (
    <div className="space-y-6">
      <Row title="Variants">
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="tertiary">Tertiary</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="icon" aria-label="Add item">
          <Plus />
        </Button>
      </Row>
      <Row title="Small">
        <Button size="small">Primary</Button>
        <Button size="small" variant="secondary">
          Secondary
        </Button>
        <Button size="small" variant="tertiary">
          Tertiary
        </Button>
        <Button size="small" variant="destructive">
          Destructive
        </Button>
        <Button size="small" variant="icon" aria-label="Add item">
          <Plus />
        </Button>
      </Row>
      <Row title="With icon">
        <Button>
          <Plus /> Add
        </Button>
        <Button variant="secondary">
          <Plus /> Add
        </Button>
        <Button variant="tertiary">
          <Plus /> Add
        </Button>
      </Row>
      <Row title="With dropdown">
        <Button dropdown>Actions</Button>
        <Button variant="secondary" dropdown>
          Actions
        </Button>
        <Button variant="tertiary" dropdown>
          Actions
        </Button>
      </Row>
      <Row title="Disabled">
        <Button disabled>Primary</Button>
        <Button variant="secondary" disabled>
          Secondary
        </Button>
        <Button variant="tertiary" disabled>
          Tertiary
        </Button>
        <Button variant="destructive" disabled>
          <Trash2 /> Delete
        </Button>
        <Button variant="icon" disabled aria-label="Add item">
          <Plus />
        </Button>
      </Row>
      <Row title="Loading (Primary and Destructive only)">
        <Button loading>Saving</Button>
        <Button size="small" loading>
          Saving
        </Button>
        <Button variant="destructive" loading>
          Deleting
        </Button>
      </Row>
    </div>
  )
}
