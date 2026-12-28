"use client"

import { useState } from "react"

import { Search as SearchIcon, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  MenuHighlight,
  MenuRowContent,
  menuLabelClass,
  menuPanelLookClass,
  menuRowClass,
} from "@/components/ui/menu-parts"
import { Search, type SearchResult } from "@/components/ui/search"
import { Tooltip } from "@/components/ui/tooltip"

function Example({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-label-large text-on-surface-variant">{title}</h3>
      {children}
    </div>
  )
}

const people = ["Alice Adams", "Alan Brooks", "Alba Chen", "Bruno Diaz", "Carla Evans", "Chandra Fox", "Dmitri Gray"]

/** A table-toolbar search that filters a list the way Luna's docs ask: 3 characters, 500 ms, restore on clear. */
function Filtering() {
  const [query, setQuery] = useState("")
  const [searching, setSearching] = useState(false)
  const results = people.filter((name) => name.toLowerCase().includes(query.toLowerCase()))
  return (
    <div className="space-y-2">
      <Search
        aria-label="Search people"
        size="small"
        loading={searching}
        matchCount={query ? `${results.length} results` : undefined}
        onSearch={(value) => {
          setSearching(true)
          // Pretend the server takes a moment.
          setTimeout(() => {
            setQuery(value)
            setSearching(false)
          }, 700)
        }}
      />
      <ul className="text-body-medium text-on-surface">
        {results.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
      <p className="text-body-small text-on-surface-variant">
        Type at least 3 characters, then pause for half a second.
      </p>
    </div>
  )
}

const endpoints = ["Endpoint", "End User", "Enterprise", "Event log", "Firewall", "Gateway", "Mobile device"]

/** Figma's "Focused with results menu": the focused field and the menu under it, drawn static so it is always visible. */
function FocusedWithResults() {
  return (
    <div className="max-w-70">
      <div className="flex h-8 items-center gap-xsmall rounded-sm border border-primary bg-surface-container-lowest px-xsmall shadow-[inset_0_0_0_2px_var(--color-primary)]">
        <SearchIcon aria-hidden className="size-4 shrink-0 text-on-surface-variant" />
        <span className="flex-1 text-body-medium text-on-surface">End</span>
        <X aria-hidden className="size-3.5 shrink-0 text-on-surface-variant" />
      </div>
      <div className={`${menuPanelLookClass} mt-1`}>
        {["Endpoint", "End User"].map((label) => (
          <div key={label} className={menuRowClass}>
            <MenuRowContent
              label={
                <span className={menuLabelClass}>
                  <MenuHighlight text={label} query="End" />
                </span>
              }
            />
          </div>
        ))}
      </div>
    </div>
  )
}

/** A real field with a results menu: the list is filtered here, where a screen would call its server from `onSearch`. */
function WithResults() {
  const [query, setQuery] = useState("")
  const [picked, setPicked] = useState<string | null>(null)
  const results: SearchResult[] = endpoints
    .filter((name) => name.toLowerCase().includes(query.toLowerCase()))
    .map((name) => ({ value: name, label: name }))
  return (
    <div className="space-y-2">
      <Search
        aria-label="Search devices"
        size="small"
        results={results}
        debounce={0}
        onSearch={setQuery}
        onResultSelect={(result) => setPicked(result.label)}
        className="max-w-70"
      />
      <p className="text-body-small text-on-surface-variant">
        Type at least 3 characters, such as “end” or “fire”. Chosen: {picked ?? "nothing yet"}
      </p>
    </div>
  )
}

function Controlled() {
  const [value, setValue] = useState("firewall")
  return (
    <div className="space-y-2">
      <Search aria-label="Search" value={value} onValueChange={setValue} />
      <Button variant="tertiary" onClick={() => setValue("")}>
        Reset
      </Button>
    </div>
  )
}

export function SearchPreview() {
  return (
    <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
      <Example title="Behavior: focused with results menu (Figma's frame, drawn static)">
        <FocusedWithResults />
      </Example>
      <Example title="Behavior, live: results menu under the field (type “end”)">
        <WithResults />
      </Example>
      <Example title="Default (40px)">
        <Search aria-label="Search" className="max-w-70" />
      </Example>
      <Example title="Default, with a value (clear button)">
        <Search aria-label="Search" defaultValue="Firewall" className="max-w-70" />
      </Example>
      <Example title="Default, loading">
        <Search aria-label="Search" defaultValue="Firewall" loading className="max-w-70" />
      </Example>
      <Example title="Small (32px)">
        <Search aria-label="Search" size="small" className="max-w-70" />
      </Example>
      <Example title="Small, with a value">
        <Search aria-label="Search" size="small" defaultValue="Firewall" className="max-w-70" />
      </Example>
      <Example title="Small, loading">
        <Search aria-label="Search" size="small" defaultValue="Firewall" loading className="max-w-70" />
      </Example>
      <Example title="Match count after the clear button">
        <Search aria-label="Search" size="small" defaultValue="Fire" matchCount="12 results" className="max-w-70" />
      </Example>
      <Example title="Disabled">
        <Search aria-label="Search" size="small" defaultValue="Firewall" disabled className="max-w-70" />
      </Example>
      <Example title="Compact (the older table-toolbar field, 180px)">
        <Search aria-label="Search" variant="compact" className="max-w-45" />
      </Example>
      <Example title="Compact, with a value">
        <Search aria-label="Search" variant="compact" defaultValue="Firewall" className="max-w-45" />
      </Example>
      <Example title="With a tooltip listing the searchable fields (hover or focus)">
        <Tooltip content="Search by Name, Description, or Creator">
          <Search aria-label="Search" size="small" className="max-w-70" />
        </Tooltip>
      </Example>
      <Example title="Controlled">
        <Controlled />
      </Example>
      <Example title="Filtering a list: onSearch after 3 characters and 500 ms, restored on clear">
        <Filtering />
      </Example>
    </div>
  )
}
