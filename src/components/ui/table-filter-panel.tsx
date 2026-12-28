"use client"

import { ChevronDown, ChevronRight } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"

type TableFilterGroup = {
  id: string
  /** The group's title: "Severity", "Status". */
  title: string
  /** Puts Figma's 8px dot after the title, to show that a filter in this group is on. */
  active?: boolean
  /** Shows a Reset link that clears this group. */
  onReset?: () => void
  /** Open when the panel first shows. Defaults to closed. */
  defaultExpanded?: boolean
  /** The group's controls: `TableFilterOptions`, a Search, a Select, a date range. */
  children: React.ReactNode
}

type TableFilterPanelProps = {
  /** Cap it at 10: past that the panel is hard to scan. */
  groups: TableFilterGroup[]
  title?: string
  /** Shows an Apply button under the groups. Without it, the controls change the table as they are used. */
  onApply?: () => void
  /** Shows a Reset button next to Apply. */
  onReset?: () => void
  applyLabel?: string
  resetLabel?: string
  groupResetLabel?: string
}

/** One checked row of a filter group: a check box, the label and Figma's `(00)` count. */
type TableFilterOption = { value: string; label: string; count?: number }

function TableFilterOptions({
  options,
  value,
  onValueChange,
}: {
  options: TableFilterOption[]
  value: string[]
  onValueChange: (value: string[]) => void
}) {
  return (
    <div role="group" className="flex flex-col">
      {options.map((option) => (
        <div key={option.value} className="flex h-8 items-center gap-xsmall">
          <Checkbox
            label={option.label}
            checked={value.includes(option.value)}
            onCheckedChange={(checked) =>
              onValueChange(checked ? [...value, option.value] : value.filter((v) => v !== option.value))
            }
          />
          {option.count !== undefined && (
            <span className="text-label-small text-on-surface">({String(option.count).padStart(2, "0")})</span>
          )}
        </div>
      ))}
    </div>
  )
}

function FilterGroup({ group, resetLabel }: { group: TableFilterGroup; resetLabel: string }) {
  const [expanded, setExpanded] = React.useState(group.defaultExpanded ?? false)
  const bodyId = React.useId()
  return (
    <section className="border-b border-outline-variant">
      <div className="flex h-11 items-center justify-between gap-xsmall px-medium">
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={bodyId}
          onClick={() => setExpanded(!expanded)}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-xsmall rounded-xs text-left text-label-large font-semibold text-on-surface focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span className="truncate">{group.title}</span>
        </button>
        {group.onReset && group.active && (
          <button
            type="button"
            onClick={group.onReset}
            className="cursor-pointer rounded-xs text-label-large text-text-link hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {resetLabel}
          </button>
        )}
        {group.active && (
          <span aria-hidden data-slot="filter-active" className="size-2 shrink-0 rounded-full bg-primary" />
        )}
        <span aria-hidden className="text-on-surface-variant [&_svg]:size-5">
          {expanded ? <ChevronDown /> : <ChevronRight />}
        </span>
      </div>
      <div id={bodyId} hidden={!expanded} className={cn("px-medium pt-xxsmall pb-small", !expanded && "hidden")}>
        {group.children}
      </div>
    </section>
  )
}

/** Figma's `_Filter_Panel`: a 260px column of collapsible groups at the left of the table. */
function TableFilterPanel({
  groups,
  title = "Filters",
  onApply,
  onReset,
  applyLabel = "Apply",
  resetLabel = "Reset",
  groupResetLabel = "Reset",
}: TableFilterPanelProps) {
  return (
    <aside
      aria-label={title}
      data-slot="table-filter-panel"
      className="flex w-65 shrink-0 flex-col border-r border-outline-variant bg-surface-container-lowest"
    >
      <div className="flex h-13 shrink-0 items-center border-b border-outline-variant px-medium text-label-large font-semibold text-on-surface">
        {title}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {groups.map((group) => (
          <FilterGroup key={group.id} group={group} resetLabel={groupResetLabel} />
        ))}
      </div>
      {(onApply || onReset) && (
        <div className="flex shrink-0 items-center gap-xsmall border-t border-outline-variant p-medium">
          {onApply && <Button onClick={onApply}>{applyLabel}</Button>}
          {onReset && (
            <Button variant="tertiary" onClick={onReset}>
              {resetLabel}
            </Button>
          )}
        </div>
      )}
    </aside>
  )
}

export { TableFilterOptions, TableFilterPanel }
export type { TableFilterGroup, TableFilterOption, TableFilterPanelProps }
