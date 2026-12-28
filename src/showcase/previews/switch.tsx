"use client"

import { useState } from "react"

import { Switch } from "@/components/ui/switch"

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-label-large text-on-surface-variant">{title}</h3>
      <div className="flex flex-wrap items-start gap-x-8 gap-y-4">{children}</div>
    </div>
  )
}

function Controlled() {
  const [on, setOn] = useState(true)
  return <Switch label={on ? "Notifications on" : "Notifications off"} checked={on} onCheckedChange={setOn} />
}

export function SwitchPreview() {
  return (
    <div className="space-y-6">
      <Row title="Condition (tab in for the focus ring; hover and press for those states)">
        <Switch label="Off" />
        <Switch label="On" defaultChecked />
      </Row>
      <Row title="Disabled">
        <Switch label="Off" disabled />
        <Switch label="On" defaultChecked disabled />
      </Row>
      <Row title="With description">
        <Switch label="Wi-Fi" description="Join known networks automatically" />
        <Switch label="Developer mode" description="Enables extra tools" defaultChecked />
        <Switch label="Disabled" description="Managed by your admin" defaultChecked disabled />
      </Row>
      <Row title="Controlled">
        <Controlled />
      </Row>
    </div>
  )
}
