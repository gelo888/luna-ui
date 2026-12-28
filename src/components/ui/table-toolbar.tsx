"use client"

import { Download, PanelLeft, RefreshCw } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Chip } from "@/components/ui/chip"
import { Search, type SearchProps } from "@/components/ui/search"
import { Switch } from "@/components/ui/switch"
import { Tooltip } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

type TableToolbarFilter = {
  id: string
  label: string
  count?: number
}

/** What goes in the strip above the table. Every part is optional: leave out what the table does not need. */
type TableToolbarProps = {
  /** "Showing 250 of 500". Include one whenever the table has a filter panel. */
  results?: React.ReactNode
  /** "Updated: Sep 23, 2026 04:20 PM", after the results. */
  updated?: React.ReactNode
  /** Adds a refresh button after `updated`. */
  onRefresh?: () => void
  refreshLabel?: string
  /** A switch for the grouped view, such as "Group by parent". */
  groupToggle?: { label: string; checked: boolean; onCheckedChange: (checked: boolean) => void }
  /** The table's search. It is the compact field, 32px high, and follows Search's rules for when it searches. */
  search?: Omit<SearchProps, "variant" | "size">
  /** Up to four inline filters, for a table with no filter panel. */
  filters?: React.ReactNode
  /** Buttons at the right: an Actions menu, "Add new". Disable them while the table loads. */
  actions?: React.ReactNode
  /** Adds the Export icon button. Disable it while rows load. */
  onExport?: () => void
  exportLabel?: string
  exportDisabled?: boolean
  /** Filters that are on, as chips with an ✕ that clears each one. */
  activeFilters?: TableToolbarFilter[]
  onRemoveFilter?: (id: string) => void
  /** Adds a Reset button after the chips. */
  onResetFilters?: () => void
  resetFiltersLabel?: string
}

type InternalProps = TableToolbarProps & {
  /** Set by the Table when there is a filter panel. */
  filterPanel?: { open: boolean; onOpenChange: (open: boolean) => void; label: string }
  /** The column settings button, built by the Table. */
  columnSettings?: React.ReactNode
}

/** Figma's `_Table Toolbar` (Interactive and Simple), with its Filter Summary row. */
function TableToolbar({
  results,
  updated,
  onRefresh,
  refreshLabel = "Refresh",
  groupToggle,
  search,
  filters,
  actions,
  onExport,
  exportLabel = "Export",
  exportDisabled,
  activeFilters,
  onRemoveFilter,
  onResetFilters,
  resetFiltersLabel = "Reset",
  filterPanel,
  columnSettings,
}: InternalProps) {
  return (
    <div data-slot="table-toolbar" className="shrink-0 bg-surface-chrome">
      <div className="flex min-h-13 flex-wrap items-center gap-xsmall px-small py-xxsmall">
        {filterPanel && (
          <Tooltip content={filterPanel.label}>
            <Button
              variant="icon"
              size="small"
              aria-label={filterPanel.label}
              aria-pressed={filterPanel.open}
              onClick={() => filterPanel.onOpenChange(!filterPanel.open)}
              className={cn(filterPanel.open && "bg-surface-state-selected")}
            >
              <PanelLeft />
            </Button>
          </Tooltip>
        )}
        {(results || updated) && (
          <div className="flex items-center gap-small text-body-medium text-on-surface">
            {results && <span aria-live="polite">{results}</span>}
            {updated && (
              <span className="flex items-center gap-xxsmall border-l border-outline-variant pl-small text-on-surface-variant">
                {updated}
                {onRefresh && (
                  <Tooltip content={refreshLabel}>
                    <button
                      type="button"
                      aria-label={refreshLabel}
                      onClick={onRefresh}
                      className="inline-flex size-6 cursor-pointer items-center justify-center rounded-sm text-primary hover:bg-surface-overlay-neutral-10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary [&_svg]:size-4"
                    >
                      <RefreshCw />
                    </button>
                  </Tooltip>
                )}
              </span>
            )}
          </div>
        )}
        <div className="ml-auto flex flex-wrap items-center gap-xsmall">
          {groupToggle && <Switch {...groupToggle} />}
          {filters}
          {search && <Search variant="compact" {...search} className={cn("w-45", search.className)} />}
          {actions}
          {columnSettings}
          {onExport && (
            <Tooltip content={exportLabel}>
              <Button variant="icon" size="small" aria-label={exportLabel} disabled={exportDisabled} onClick={onExport}>
                <Download />
              </Button>
            </Tooltip>
          )}
        </div>
      </div>
      {activeFilters && activeFilters.length > 0 && (
        <div
          data-slot="table-filter-summary"
          className="flex flex-wrap items-center gap-medium border-b border-outline-variant bg-surface-container-lowest px-small py-xsmall"
        >
          <ul aria-label="Active filters" className="flex flex-wrap items-center gap-xsmall">
            {activeFilters.map((filter) => (
              <li key={filter.id}>
                <Chip
                  count={filter.count}
                  onDismiss={() => onRemoveFilter?.(filter.id)}
                  dismissLabel={`Remove filter: ${filter.label}`}
                >
                  {filter.label}
                </Chip>
              </li>
            ))}
          </ul>
          {onResetFilters && (
            <Button variant="tertiary" onClick={onResetFilters}>
              {resetFiltersLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

export { TableToolbar }
export type { TableToolbarFilter, TableToolbarProps }
