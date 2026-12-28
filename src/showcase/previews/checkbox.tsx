"use client"

import { useState } from "react"

import { Checkbox } from "@/components/ui/checkbox"

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-label-large text-on-surface-variant">{title}</h3>
      <div className="flex flex-wrap items-start gap-x-8 gap-y-4">{children}</div>
    </div>
  )
}

/** A parent checkbox that is indeterminate while only some of its children are checked. */
function SelectAll() {
  const [items, setItems] = useState({ email: true, sms: false, push: false })
  const values = Object.values(items)
  const all = values.every(Boolean)
  const some = values.some(Boolean)

  return (
    <div className="space-y-2">
      <Checkbox
        label="All notifications"
        checked={all}
        indeterminate={some && !all}
        onCheckedChange={(checked) => setItems({ email: checked, sms: checked, push: checked })}
      />
      <div className="space-y-2 pl-6">
        {(Object.keys(items) as (keyof typeof items)[]).map((key) => (
          <Checkbox
            key={key}
            label={key === "sms" ? "Text message" : key === "push" ? "Push" : "Email"}
            checked={items[key]}
            onCheckedChange={(checked) => setItems({ ...items, [key]: checked })}
          />
        ))}
      </div>
    </div>
  )
}

export function CheckboxPreview() {
  return (
    <div className="space-y-6">
      <Row title="Condition (tab into one for the focus ring, hover for the hover state)">
        <Checkbox label="Unchecked" />
        <Checkbox label="Checked" defaultChecked />
        <Checkbox label="Indeterminate" indeterminate />
      </Row>
      <Row title="Disabled">
        <Checkbox label="Unchecked" disabled />
        <Checkbox label="Checked" defaultChecked disabled />
        <Checkbox label="Indeterminate" indeterminate disabled />
      </Row>
      <Row title="With description">
        <Checkbox label="Email me" description="A weekly digest of what changed" />
        <Checkbox label="Share usage data" description="Helps us improve" defaultChecked />
      </Row>
      <Row title="Parent and children">
        <SelectAll />
      </Row>
    </div>
  )
}
