import { Info, Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Tooltip } from "@/components/ui/tooltip"

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-label-large text-on-surface-variant">{title}</h3>
      <div className="flex flex-wrap items-center gap-4">{children}</div>
    </div>
  )
}

export function TooltipPreview() {
  return (
    <div className="space-y-6">
      <Row title="Icon buttons (hover for about 300ms, or tab to one for an instant tooltip; Esc closes it)">
        <Tooltip content="Add item">
          <Button variant="icon" aria-label="Add item">
            <Plus />
          </Button>
        </Tooltip>
        <Tooltip content="Delete">
          <Button variant="icon" aria-label="Delete">
            <Trash2 />
          </Button>
        </Tooltip>
      </Row>
      <Row title="Side (top is the default and flips when there is no room)">
        {(["top", "bottom", "left", "right"] as const).map((side) => (
          <Tooltip key={side} content={`On the ${side}`} side={side}>
            <Button variant="secondary">{side}</Button>
          </Tooltip>
        ))}
      </Row>
      <Row title="A long phrase wraps at 320px">
        <Tooltip content="This phrase is deliberately long so that it reaches the maximum width of the tooltip and wraps onto a second line.">
          <Button variant="tertiary">Long phrase</Button>
        </Tooltip>
      </Row>
      <Row title="Info icon as the trigger (see the registry note about Popover)">
        <Tooltip content="Shown in your profile">
          <button type="button" aria-label="About this field" className="rounded-full text-on-surface-variant focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            <Info className="size-[18px]" />
          </button>
        </Tooltip>
      </Row>
      <Row title="Near the edge (nudged, never cropped)">
        <div className="w-full text-right">
          <Tooltip content="Nudged left so it is never cropped">
            <Button variant="secondary">Right edge</Button>
          </Tooltip>
        </div>
      </Row>
    </div>
  )
}
