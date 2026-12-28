"use client"

import { Columns3, GripVertical, Menu as MenuIcon, Pin, PinOff } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { Popover } from "@/components/ui/popover"
import { Search } from "@/components/ui/search"
import type { TableColumnState, TableLabels } from "@/components/ui/table-types"
import { useReorder } from "@/components/ui/use-reorder"
import { cn } from "@/lib/utils"

/** Figma's `_Column Menu` (Options): 220px wide. */
function TableHeaderMenu({
  header,
  pinned,
  labels,
  onPinChange,
  onAutosize,
  onAutosizeAll,
  onReset,
}: {
  header: string
  pinned: boolean
  labels: TableLabels
  onPinChange: (pinned: boolean) => void
  onAutosize: () => void
  onAutosizeAll: () => void
  onReset: () => void
}) {
  return (
    <Menu>
      <MenuTrigger
        render={
          <button
            type="button"
            aria-label={`${labels.columnMenu}: ${header}`}
            aria-haspopup="menu"
            // Shown while the header is hovered or the menu is in use, as in Figma's Hover header.
            className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-xs text-on-surface-variant opacity-0 group-hover/header:opacity-100 hover:bg-surface-overlay-neutral-10 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary data-popup-open:opacity-100 [&_svg]:size-4"
            // The header sorts when clicked: opening the menu must not.
            onClick={(event) => event.stopPropagation()}
          />
        }
      >
        <MenuIcon />
      </MenuTrigger>
      <MenuContent align="end" className="w-55">
        <MenuItem icon={pinned ? <PinOff /> : <Pin />} onClick={() => onPinChange(!pinned)}>
          {pinned ? labels.unpinColumn : labels.pinColumn}
        </MenuItem>
        <MenuItem onClick={onAutosize}>{labels.autosizeColumn}</MenuItem>
        <MenuItem onClick={onAutosizeAll}>{labels.autosizeAll}</MenuItem>
        <MenuSeparator />
        <MenuItem onClick={onReset}>{labels.resetColumns}</MenuItem>
      </MenuContent>
    </Menu>
  )
}

type SettingsColumn = { id: string; header: string; fixed: boolean }

/** Figma's `_Column Menu` (Columns): a search, then every column with a check box and a drag handle. */
function TableColumnSettings({
  columns,
  state,
  labels,
  onChange,
  settingsLabel,
}: {
  /** In the table's current order. `fixed` is the Actions column, which has no handle. */
  columns: SettingsColumn[]
  state: TableColumnState
  labels: TableLabels
  onChange: (state: TableColumnState) => void
  settingsLabel: string
}) {
  const [query, setQuery] = React.useState("")
  const listRef = React.useRef<HTMLUListElement>(null)
  const movable = columns.filter((column) => !column.fixed).map((column) => column.id)
  const names = new Map(columns.map((column) => [column.id, column.header]))

  const reorder = useReorder({
    ids: movable,
    onReorder: (order) => onChange({ ...state, order }),
    nameOf: (id) => names.get(id) ?? id,
    describe: labels.moved,
    root: listRef,
  })

  const shown = columns.filter((column) => column.header.toLowerCase().includes(query.trim().toLowerCase()))
  const visibleCount = columns.filter((column) => !state.hidden.includes(column.id)).length

  return (
    <Popover
      label={settingsLabel}
      tooltip={settingsLabel}
      side="bottom"
      className="w-55 p-0"
      trigger={
        <Button variant="icon" size="small">
          <Columns3 />
        </Button>
      }
    >
      <div className="flex flex-col py-xxsmall">
        <div className="px-xsmall pb-xxsmall">
          <Search
            size="small"
            aria-label={settingsLabel}
            placeholder="Search..."
            value={query}
            onValueChange={setQuery}
          />
        </div>
        <ul ref={listRef} className="flex max-h-60 flex-col overflow-y-auto">
          {shown.map((column) => {
            const hidden = state.hidden.includes(column.id)
            return (
              <li
                key={column.id}
                {...reorder.itemProps(column.id)}
                className={cn(
                  "relative flex h-8 items-center gap-xsmall px-xsmall",
                  "data-dragging:bg-surface-state-selected",
                  "data-[drop=before]:before:absolute data-[drop=before]:before:inset-x-0 data-[drop=before]:before:top-0 data-[drop=before]:before:h-0.5 data-[drop=before]:before:bg-primary",
                  "data-[drop=after]:after:absolute data-[drop=after]:after:inset-x-0 data-[drop=after]:after:bottom-0 data-[drop=after]:after:h-0.5 data-[drop=after]:after:bg-primary",
                )}
              >
                {column.fixed || query ? (
                  <span aria-hidden className="size-4 shrink-0" />
                ) : (
                  <button
                    type="button"
                    aria-label={`${labels.reorderRow}: ${column.header}`}
                    {...reorder.handleProps(column.id)}
                    className="inline-flex size-4 shrink-0 cursor-grab items-center justify-center rounded-xs text-on-surface-variant focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary"
                  >
                    <GripVertical aria-hidden className="size-4" />
                  </button>
                )}
                <Checkbox
                  label={column.header}
                  checked={!hidden}
                  // The last column left cannot be hidden: a table with no columns is not a table.
                  disabled={!hidden && visibleCount === 1}
                  onCheckedChange={(checked) =>
                    onChange({
                      ...state,
                      hidden: checked ? state.hidden.filter((id) => id !== column.id) : [...state.hidden, column.id],
                    })
                  }
                />
              </li>
            )
          })}
        </ul>
        <span role="status" className="sr-only">
          {reorder.announcement}
        </span>
      </div>
    </Popover>
  )
}

export { TableColumnSettings, TableHeaderMenu }
