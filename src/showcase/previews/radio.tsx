"use client"

import { useState } from "react"

import { Radio, RadioGroup } from "@/components/ui/radio"

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-label-large text-on-surface-variant">{title}</h3>
      <div className="flex flex-wrap items-start gap-x-12 gap-y-4">{children}</div>
    </div>
  )
}

function Controlled() {
  const [plan, setPlan] = useState("pro")
  return (
    <div className="space-y-2">
      <RadioGroup aria-label="Controlled plan" value={plan} onValueChange={setPlan}>
        <Radio value="free" label="Free" />
        <Radio value="pro" label="Pro" />
        <Radio value="team" label="Team" />
      </RadioGroup>
      <p className="text-body-small text-on-surface-variant">Selected: {plan}</p>
    </div>
  )
}

export function RadioPreview() {
  return (
    <div className="space-y-6">
      <Row title="Group (arrow keys move the selection; tab in for the focus ring, hover for the hover state)">
        <RadioGroup aria-label="Plan" defaultValue="pro">
          <Radio value="free" label="Free" />
          <Radio value="pro" label="Pro" />
          <Radio value="team" label="Team" />
        </RadioGroup>
      </Row>
      <Row title="With description">
        <RadioGroup aria-label="Delivery" defaultValue="standard">
          <Radio value="standard" label="Standard" description="Arrives in 3 to 5 days" />
          <Radio value="express" label="Express" description="Arrives tomorrow" />
        </RadioGroup>
      </Row>
      <Row title="Disabled">
        <RadioGroup aria-label="Disabled unselected" defaultValue="">
          <Radio value="a" label="Unselected" disabled />
        </RadioGroup>
        <RadioGroup aria-label="Disabled selected" defaultValue="a">
          <Radio value="a" label="Selected" description="With a description" disabled />
        </RadioGroup>
        <RadioGroup aria-label="Disabled group" defaultValue="a" disabled>
          <Radio value="a" label="Whole group" />
          <Radio value="b" label="disabled" />
        </RadioGroup>
      </Row>
      <Row title="Controlled">
        <Controlled />
      </Row>
    </div>
  )
}
