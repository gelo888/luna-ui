"use client"

import { Globe, Server, Shield } from "lucide-react"
import { useState } from "react"

import { Select, type SelectEntry } from "@/components/ui/select"

function Example({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <h3 className="text-label-large text-on-surface-variant">{title}</h3>
      {children}
    </div>
  )
}

const regions: SelectEntry[] = [
  { value: "eu", label: "Europe", subtitle: "Ireland, Germany" },
  { value: "us", label: "United States" },
  { value: "ap", label: "Asia Pacific" },
]

const grouped: SelectEntry[] = [
  {
    type: "section",
    label: "Americas",
    options: [
      { value: "us-east", label: "US East", count: 12 },
      { value: "us-west", label: "US West", count: 8 },
    ],
  },
  { type: "separator" },
  {
    type: "section",
    label: "Europe",
    options: [
      { value: "ie", label: "Ireland", count: 5 },
      { value: "de", label: "Germany", count: 3, disabled: true },
    ],
  },
]

const withIcons: SelectEntry[] = [
  { value: "global", label: "Global", icon: <Globe />, subtitle: "All sites" },
  { value: "site", label: "Site", icon: <Server /> },
  { value: "firewall", label: "Firewall", icon: <Shield /> },
]

function Controlled() {
  const [value, setValue] = useState<string | null>("us")
  return (
    <div className="space-y-2">
      <Select label="Region" options={regions} value={value} onValueChange={setValue} />
      <p className="text-body-small text-on-surface-variant">Value: {value ?? "none"}</p>
    </div>
  )
}

export function SelectPreview() {
  return (
    <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
      <Example title="Default (open it to see the menu)">
        <Select label="Region" options={regions} />
      </Example>
      <Example title="Filled">
        <Select label="Region" options={regions} defaultValue="eu" />
      </Example>
      <Example title="Required, with helper text">
        <Select label="Region" options={regions} required helperText="Pick the closest region" />
      </Example>
      <Example title="Error">
        <Select label="Region" options={regions} error="Choose a region" />
      </Example>
      <Example title="Success">
        <Select label="Region" options={regions} defaultValue="eu" success="Region is available" />
      </Example>
      <Example title="Disabled">
        <Select label="Region" options={regions} defaultValue="eu" disabled />
      </Example>
      <Example title="Sections, separator, counts and a disabled option">
        <Select label="Region" options={grouped} />
      </Example>
      <Example title="Leading icons (every option has one)">
        <Select label="Scope" options={withIcons} />
      </Example>
      <Example title="Multiple: the field shows the label, or “n selected”">
        <Select label="Regions" options={regions} multiple defaultValue={["eu", "us"]} helperText="Select all that apply" />
      </Example>
      <Example title="No options">
        <Select label="Region" options={[]} />
      </Example>
      <Example title="Small (32px, no label)">
        <Select size="small" aria-label="Region" placeholder="All regions" options={regions} />
      </Example>
      <Example title="Small with a leading icon, clearable">
        <Select size="small" aria-label="Region" placeholder="All regions" leadingIcon={<Globe />} clearable options={regions} defaultValue="eu" />
      </Example>
      <Example title="Small, multiple">
        <Select size="small" aria-label="Regions" placeholder="All regions" options={regions} multiple clearable defaultValue={["eu", "us"]} />
      </Example>
      <Example title="Small, disabled">
        <Select size="small" aria-label="Region" placeholder="All regions" options={regions} disabled />
      </Example>
      <Example title="Controlled">
        <Controlled />
      </Example>
    </div>
  )
}
