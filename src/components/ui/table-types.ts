import type * as React from "react"

import type { ScoreTone, SeverityTone, StatusTone } from "@/components/ui/chip"

/** One icon button in an Actions cell. */
type TableRowAction = {
  /** Names the action. The row's own name is added after it, as the docs ask: "Edit: Case 4821". */
  label: string
  icon: React.ReactNode
  onClick: () => void
}

type TableColumnBase = {
  /** Used for the column state, the sort and the default `value`, which reads `row[id]`. */
  id: string
  /** The column header. Sentence case: "Risk score", "Case ID". */
  header: string
  /** A definition of the column, shown in a Tooltip on the info icon after the header. */
  info?: string
  /** Lets the header sort the column. The screen (or the server) does the sorting: see `onSortChange`. */
  sortable?: boolean
  /** A fixed width in pixels. Without it the column shares the space that is left. */
  width?: number
  /** The least width the column can be resized to, and what the table counts for a column with no `width`. */
  minWidth?: number
}

type TableColumn<Row> = TableColumnBase &
  (
    | {
        /** Plain text. The default. */
        type?: "text"
        value?: (row: Row) => string | number | null | undefined
      }
    | {
        type: "link"
        value?: (row: Row) => string | null | undefined
        /** Makes the text a link. */
        href?: (row: Row) => string
        /** Makes the text a button that runs this, for a link that does not leave the page. */
        onNavigate?: (row: Row) => void
      }
    | {
        /** A coloured dot with the state. */
        type: "status"
        value: (row: Row) => { label: string; tone: StatusTone } | null | undefined
      }
    | {
        /** A shape that carries the level, with its name. */
        type: "priority"
        value: (row: Row) => { label: string; tone: SeverityTone } | null | undefined
      }
    | {
        /** A solid pill with a number. */
        type: "risk-score"
        value: (row: Row) => { score: number | string; tone: ScoreTone } | null | undefined
      }
    | {
        type: "tags"
        value: (row: Row) => string[] | null | undefined
        /** How many tags show before the `+N` count. Defaults to 2. */
        maxTags?: number
      }
    | {
        /** Up to four icon buttons, then a three-dot menu for the rest. Always the last column, never moved. */
        type: "actions"
        actions: (row: Row) => TableRowAction[]
        sortable?: never
      }
    | {
        /** Anything else: a Select, an Input, a ValidationMessage, a platform icon with text. */
        type: "custom"
        cell: (row: Row) => React.ReactNode
      }
  )

type TableSort = { columnId: string; direction: "ascending" | "descending" } | null

type TableDensity = "compact" | "default" | "comfortable"

/** What the header menu and the column settings change. Keep it per table and per person, as the docs ask. */
type TableColumnState = {
  /** Column ids, left to right. A column missing from the list goes at the end. */
  order: string[]
  /** Columns taken out of the table. */
  hidden: string[]
  /** Columns held at the left while the rest scrolls. */
  pinned: string[]
  /** Widths in pixels that someone set by dragging or autosizing. */
  widths: Record<string, number>
}

type TableLabels = {
  selectAll: string
  selectRow: string
  expandRow: string
  collapseRow: string
  reorderRow: string
  reorderHint: string
  moved: (name: string, position: number, total: number) => string
  sortedAscending: string
  sortedDescending: string
  columnMenu: string
  pinColumn: string
  unpinColumn: string
  autosizeColumn: string
  autosizeAll: string
  resetColumns: string
  resizeColumn: string
  more: string
  actions: string
  noResults: string
  noResultsFiltered: string
  loading: string
  selected: (count: number) => string
  pageSelected: (count: number) => string
  selectAllResults: (total: number) => string
  allSelected: (total: number) => string
  clearSelection: string
  moreTags: (count: number, names: string) => string
}

const defaultTableLabels: TableLabels = {
  selectAll: "Select all rows",
  selectRow: "Select row",
  expandRow: "Expand row",
  collapseRow: "Collapse row",
  reorderRow: "Reorder row",
  reorderHint: "Drag to reorder, or press Alt with the up or down arrow.",
  moved: (name, position, total) => `${name} moved to position ${position} of ${total}`,
  sortedAscending: "Sorted ascending",
  sortedDescending: "Sorted descending",
  columnMenu: "Column options",
  pinColumn: "Pin column",
  unpinColumn: "Unpin column",
  autosizeColumn: "Autosize this column",
  autosizeAll: "Autosize all columns",
  resetColumns: "Reset columns",
  resizeColumn: "Resize column",
  more: "More actions",
  actions: "Actions",
  noResults: "No results found",
  noResultsFiltered: "Try adjusting your filters to find what you're looking for",
  loading: "Loading",
  selected: (count) => `${count} selected`,
  pageSelected: (count) => `All ${count} results on this page are selected.`,
  selectAllResults: (total) => `Select all ${total} results`,
  allSelected: (total) => `All ${total} results are selected.`,
  clearSelection: "Clear selection",
  moreTags: (count, names) => `${count} more: ${names}`,
}

export { defaultTableLabels }
export type { TableColumn, TableColumnState, TableDensity, TableLabels, TableRowAction, TableSort }
