"use client"

import { HelpCircle } from "lucide-react"
import { useState } from "react"

import { Checkbox } from "@/components/ui/checkbox"
import { Chip } from "@/components/ui/chip"
import { Input } from "@/components/ui/input"
import { Popover } from "@/components/ui/popover"
import { Radio, RadioGroup } from "@/components/ui/radio"
import { Switch } from "@/components/ui/switch"

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-label-large text-on-surface-variant">{title}</h3>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">{children}</div>
    </div>
  )
}

const info = {
  label: "About this setting",
  title: "Why we ask",
  children: "Usage data is anonymous and helps us tune alerts. You can turn it off at any time.",
}

export function PopoverPreview() {
  const [opened, setOpened] = useState(0)

  return (
    <div className="space-y-6">
      <Row title="Content (click to open; hover for the More info label; Esc, an outside click or the trigger closes it)">
        <Popover label="About this value">
          Example body content, a few sentences long, so it reads as the plain text variant of the panel.
        </Popover>
        <Popover label="About severity" title="Severity">
          How urgent a finding is. Critical needs action today; low can wait for the next review.
        </Popover>
        <Popover
          label="About scores"
          sections={[
            { title: "Critical", children: "Act today." },
            { title: "Medium", children: "Review this week, and check whether it affects more than one endpoint." },
            { title: "Low", children: "Review at the next planned review." },
          ]}
        />
        <Popover label="Active filters" title="Filters">
          <div className="flex flex-wrap gap-xsmall">
            <Chip onDismiss={() => {}} dismissLabel="Remove Windows">
              Windows
            </Chip>
            <Chip onDismiss={() => {}} dismissLabel="Remove macOS">
              macOS
            </Chip>
            <Chip onDismiss={() => {}} dismissLabel="Remove Linux">
              Linux
            </Chip>
          </div>
        </Popover>
      </Row>

      <Row title="Another icon, another side, no hover label, another trigger">
        <Popover label="Help for this panel" icon={<HelpCircle />}>
          Use the help icon when the panel explains how to do something, not what something is.
        </Popover>
        <Popover label="Below" side="bottom" title="Below">
          Opens under the trigger.
        </Popover>
        <Popover label="Without a hover label" tooltip={false}>
          The trigger shows no label on hover.
        </Popover>
        <Popover
          label="Learn more about retention"
          trigger={
            <button
              type="button"
              className="rounded-xs text-label-large text-text-link underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Learn more
            </button>
          }
          tooltip={false}
        >
          Events are kept for 90 days, then archived.
        </Popover>
      </Row>

      <Row title="Only one at a time (open one, then click the other)">
        <Popover label="First" title="First" onOpenChange={(open) => open && setOpened((n) => n + 1)}>
          Opening the second closes this one.
        </Popover>
        <Popover label="Second" title="Second">
          Opening the first closes this one.
        </Popover>
        <span className="text-body-small text-on-surface-variant">First opened {opened} times</span>
      </Row>

      <Row title="Near the edge (nudged, never cropped)">
        <div className="w-full text-right">
          <Popover label="At the right edge" title="Right edge">
            The panel slides left instead of being cropped.
          </Popover>
        </div>
      </Row>

      <Row title="As the info icon of a control (the label's click still toggles the control; the icon does not)">
        <Checkbox label="Share usage data" info={info} />
        <Switch label="Share usage data" info={info} />
        <RadioGroup aria-label="Plan" defaultValue="a">
          <Radio value="a" label="Share usage data" info={info} />
        </RadioGroup>
        <Switch label="Disabled, but it can still say why" info={info} disabled />
      </Row>
      <Row title="Input (the icon floats with the label; click the field to type, click the icon to open)">
        <div className="w-72">
          <Input label="Display name" info={info} />
        </div>
        <div className="w-72">
          <Input label="Display name" info={info} defaultValue="Ada" required />
        </div>
      </Row>
    </div>
  )
}
