"use client"

import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, GripVertical, Info } from "lucide-react"
import * as React from "react"

import { Skeleton } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Paginator, type PaginatorProps } from "@/components/ui/paginator"
import { TableColumnSettings, TableHeaderMenu } from "@/components/ui/table-column-menu"
import { actionSlots, actionsWidth, renderCell } from "@/components/ui/table-cells"
import { TableFilterPanel, type TableFilterPanelProps } from "@/components/ui/table-filter-panel"
import { TableToolbar, type TableToolbarProps } from "@/components/ui/table-toolbar"
import {
  defaultTableLabels,
  type TableColumn,
  type TableColumnState,
  type TableDensity,
  type TableLabels,
  type TableSort,
} from "@/components/ui/table-types"
import { Tooltip } from "@/components/ui/tooltip"
import { useReorder } from "@/components/ui/use-reorder"
import { cn } from "@/lib/utils"

/** The width of the drag, expand and select columns, and the width a pinned column gets if it has none. */
const controlWidth = 32
const pinnedFallbackWidth = 160
const defaultMinWidth = 96
const resizeMin = 56

const densityValue: Record<TableDensity, string> = {
  compact: "var(--density-compact)",
  default: "var(--density-default)",
  comfortable: "var(--density-comfortable)",
}

type TableProps<Row extends object> = {
  /** Names the table for assistive technology. The visible `title`, if any, is separate. */
  label: string
  /** `interactive` is high-density: filterable, sortable, selectable. `simple` is for reference data, with no bulk actions or filter panel. */
  variant?: "interactive" | "simple"
  /** A title above the table, with an optional description under it. */
  title?: React.ReactNode
  description?: React.ReactNode
  columns: TableColumn<Row>[]
  /** The rows to show, in order. For pages and sorting, pass the page the screen already has. */
  rows: Row[]
  getRowId: (row: Row) => string
  /** Names a row for its buttons: "Edit: Case 4821". */
  getRowName?: (row: Row) => string
  /** Row height: compact 28px, default 32px, comfortable 40px. Let people choose it and remember it. */
  density?: TableDensity
  /** Makes the rows scroll inside the table and keeps the header in view. */
  maxHeight?: number | string
  /** Replaces the rows with skeleton rows. The header, toolbar and footer stay. */
  loading?: boolean
  /** With no rows, says filters caused it ("Try adjusting your filters") and keeps the footer. */
  filtered?: boolean
  /** The empty state's button, such as "Clear filters" or "Add item". */
  emptyAction?: React.ReactNode

  /** The sort. Clicking a sortable header goes ascending, descending, then none. The table does not sort the rows. */
  sort?: TableSort
  defaultSort?: TableSort
  onSortChange?: (sort: TableSort) => void

  /** Give any of the three and the table gets a column of check boxes (interactive only). */
  selectedIds?: string[]
  defaultSelectedIds?: string[]
  onSelectedIdsChange?: (ids: string[]) => void
  /** How many rows there are over all pages. With it, selecting the whole page offers "Select all N results". */
  totalRows?: number
  allResultsSelected?: boolean
  onAllResultsSelectedChange?: (selected: boolean) => void

  /** The rows under a row, for a tree. They show when the row is expanded, indented 16px a level. */
  getSubRows?: (row: Row) => Row[] | undefined
  /** A detail under a row when it is expanded, usually a small simple Table, inset 16px. */
  renderExpanded?: (row: Row) => React.ReactNode
  /** Which rows have a detail. Defaults to all of them. */
  canExpand?: (row: Row) => boolean
  expandedIds?: string[]
  defaultExpandedIds?: string[]
  onExpandedIdsChange?: (ids: string[]) => void

  /** Adds a drag handle to each top-level row. Called with the new order of their ids: render the rows in it. */
  onReorder?: (ids: string[]) => void

  /** Column order, hidden columns, pinned columns and widths. Remember them per table and per person. */
  columnState?: TableColumnState
  defaultColumnState?: Partial<TableColumnState>
  onColumnStateChange?: (state: TableColumnState) => void
  /** Each header has a menu (pin, autosize, reset). On by default for an interactive table with four columns or more. */
  columnMenu?: boolean
  /** Adds the column settings button to the toolbar: show, hide and reorder columns. Interactive only. */
  columnSettings?: boolean
  columnSettingsLabel?: string

  toolbar?: TableToolbarProps
  /** The filter panel at the left (interactive only). The toolbar gets the button that shows and hides it. */
  filterPanel?: TableFilterPanelProps & {
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
    toggleLabel?: string
  }
  /** The footer's Paginator. It is hidden when there are no rows and no filter. */
  pagination?: PaginatorProps

  labels?: Partial<TableLabels>
  className?: string
}

function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (value: T) => void) {
  const [inner, setInner] = React.useState(defaultValue)
  const controlled = value !== undefined
  const current = controlled ? value : inner
  const set = (next: T) => {
    if (!controlled) setInner(next)
    onChange?.(next)
  }
  return [current, set] as const
}

type FlatRow<Row> = { row: Row; id: string; level: number; hasChildren: boolean }

function flatten<Row>(
  rows: Row[],
  getRowId: (row: Row) => string,
  getSubRows: ((row: Row) => Row[] | undefined) | undefined,
  expanded: Set<string>,
  level = 0,
  out: FlatRow<Row>[] = [],
) {
  for (const row of rows) {
    const id = getRowId(row)
    const children = getSubRows?.(row)
    out.push({ row, id, level, hasChildren: Boolean(children?.length) })
    if (children?.length && expanded.has(id)) flatten(children, getRowId, getSubRows, expanded, level + 1, out)
  }
  return out
}

function nextSort(current: TableSort, columnId: string): TableSort {
  if (current?.columnId !== columnId) return { columnId, direction: "ascending" }
  return current.direction === "ascending" ? { columnId, direction: "descending" } : null
}

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary"

/**
 * Structured data in rows and columns, for comparing, filtering, sorting and acting on rows. Give it `columns` and
 * `rows`; it draws the header, the rows, the selection, the empty and loading states and the footer. It does not sort,
 * filter or page the rows: the screen (or the server) does, and the table says what was asked for.
 */
function Table<Row extends object>({
  label,
  variant = "interactive",
  title,
  description,
  columns,
  rows,
  getRowId,
  getRowName,
  density = "default",
  maxHeight,
  loading,
  filtered,
  emptyAction,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  selectedIds: selectedProp,
  defaultSelectedIds,
  onSelectedIdsChange,
  totalRows,
  allResultsSelected: allResultsProp,
  onAllResultsSelectedChange,
  getSubRows,
  renderExpanded,
  canExpand,
  expandedIds: expandedProp,
  defaultExpandedIds = [],
  onExpandedIdsChange,
  onReorder,
  columnState: columnStateProp,
  defaultColumnState,
  onColumnStateChange,
  columnMenu,
  columnSettings,
  columnSettingsLabel = "Column settings",
  toolbar,
  filterPanel,
  pagination,
  labels: labelsProp,
  className,
}: TableProps<Row>) {
  const labels = { ...defaultTableLabels, ...labelsProp }
  const interactive = variant === "interactive"
  const tableId = React.useId()
  const hintId = `${tableId}-hint`
  const scrollerRef = React.useRef<HTMLDivElement>(null)
  const bodyRef = React.useRef<HTMLTableSectionElement>(null)

  const [sort, setSort] = useControllable(sortProp, defaultSort, onSortChange)

  // Selection.
  const selectable =
    interactive && (selectedProp !== undefined || defaultSelectedIds !== undefined || onSelectedIdsChange !== undefined)
  const [selectedIds, setSelectedIds] = useControllable(selectedProp, defaultSelectedIds ?? [], onSelectedIdsChange)
  const [allResultsSelected, setAllResultsSelected] = useControllable(allResultsProp, false, onAllResultsSelectedChange)
  const selected = new Set(selectedIds)

  // Expanded rows.
  const [expandedIds, setExpandedIds] = useControllable(expandedProp, defaultExpandedIds, onExpandedIdsChange)
  const expanded = new Set(expandedIds)
  const flat = flatten(rows, getRowId, getSubRows, expanded)
  const detailOf = (row: Row) => Boolean(renderExpanded && (canExpand ? canExpand(row) : true))
  const canToggle = (item: FlatRow<Row>) => item.hasChildren || detailOf(item.row)
  const hasExpand = Boolean(getSubRows || renderExpanded)

  // Column state: order, hidden, pinned and widths.
  const initialColumnState: TableColumnState = {
    order: columns.map((column) => column.id),
    hidden: [],
    pinned: [],
    widths: {},
    ...defaultColumnState,
  }
  const [columnState, setColumnState] = useControllable(columnStateProp, initialColumnState, onColumnStateChange)

  const byId = new Map(columns.map((column) => [column.id, column]))
  const orderedIds = [
    ...columnState.order.filter((id) => byId.has(id)),
    ...columns.filter((column) => !columnState.order.includes(column.id)).map((column) => column.id),
  ]
  const ordered = orderedIds.map((id) => byId.get(id)!)
  // The Actions column is always last, and nothing is dropped after it.
  const inOrder = [...ordered.filter((c) => c.type !== "actions"), ...ordered.filter((c) => c.type === "actions")]
  const visible = inOrder.filter((column) => !columnState.hidden.includes(column.id))
  const isPinned = (column: TableColumn<Row>) =>
    interactive && column.type !== "actions" && columnState.pinned.includes(column.id)
  const shown = [...visible.filter(isPinned), ...visible.filter((column) => !isPinned(column))]

  const slotCount = actionSlots(
    columns.flatMap((column) => (column.type === "actions" ? flat.map((item) => column.actions(item.row).length) : [])),
  )
  const widthOf = (column: TableColumn<Row>) =>
    columnState.widths[column.id] ??
    (column.type === "actions"
      ? actionsWidth(slotCount)
      : (column.width ?? (isPinned(column) ? pinnedFallbackWidth : undefined)))

  // Layout of the leading control columns and the sticky offsets of the pinned ones.
  const reorderable = Boolean(onReorder)
  const controlCount = Number(reorderable) + Number(hasExpand) + Number(selectable)
  const controlOffsets = {
    drag: 0,
    expand: Number(reorderable) * controlWidth,
    select: (Number(reorderable) + Number(hasExpand)) * controlWidth,
  }
  let pinnedLeft = controlCount * controlWidth
  const lefts = new Map<string, number>()
  for (const column of shown) {
    if (!isPinned(column)) continue
    lefts.set(column.id, pinnedLeft)
    pinnedLeft += widthOf(column) ?? pinnedFallbackWidth
  }
  const lastPinnedId = [...shown].reverse().find(isPinned)?.id
  const colCount = controlCount + shown.length
  const minTableWidth =
    controlCount * controlWidth + shown.reduce((sum, c) => sum + (widthOf(c) ?? c.minWidth ?? defaultMinWidth), 0)
  const firstDataId = shown[0]?.id

  const setColumnWidth = (id: string, width: number) =>
    setColumnState({ ...columnState, widths: { ...columnState.widths, [id]: Math.round(width) } })

  // Autosize: the widest content in the column, plus the cell's padding.
  const measure = (id: string) => {
    const cells = scrollerRef.current?.querySelectorAll<HTMLElement>(
      `[data-column-id="${CSS.escape(id)}"] [data-cell-content]`,
    )
    let widest = 0
    cells?.forEach((cell) => {
      const natural =
        Array.from(cell.children).reduce((sum, child) => sum + child.scrollWidth, 0) + (cell.children.length - 1) * 8
      widest = Math.max(widest, natural)
    })
    return widest + 16
  }
  const autosize = (ids: string[]) => {
    const widths = { ...columnState.widths }
    for (const id of ids) {
      const column = byId.get(id)
      const measured = measure(id)
      if (column && measured > 16) widths[id] = Math.max(Math.ceil(measured), column.minWidth ?? resizeMin)
    }
    setColumnState({ ...columnState, widths })
  }
  const resetColumns = () => setColumnState({ order: columns.map((c) => c.id), hidden: [], pinned: [], widths: {} })

  // Selection logic.
  const selectableIds = flat.map((item) => item.id)
  const selectedOnPage = selectableIds.filter((id) => selected.has(id))
  const allOnPage = selectableIds.length > 0 && selectedOnPage.length === selectableIds.length
  const someOnPage = selectedOnPage.length > 0 && !allOnPage
  const changeSelection = (ids: string[]) => {
    // Any change to a choice made over all pages ends that choice.
    if (allResultsSelected) setAllResultsSelected(false)
    setSelectedIds(ids)
  }
  const toggleRow = (id: string, checked: boolean) =>
    changeSelection(checked ? [...selectedIds, id] : selectedIds.filter((x) => x !== id))
  const toggleAll = (checked: boolean) =>
    changeSelection(
      checked
        ? [...selectedIds, ...selectableIds.filter((id) => !selected.has(id))]
        : selectedIds.filter((id) => !selectableIds.includes(id)),
    )
  const selectedCount = allResultsSelected && totalRows ? totalRows : selectedIds.length
  const offerAll =
    selectable && !allResultsSelected && allOnPage && totalRows !== undefined && totalRows > selectableIds.length
  const showBanner = selectable && ((allResultsSelected && totalRows !== undefined) || offerAll)

  // Reordering the top-level rows.
  const topIds = rows.map(getRowId)
  const nameOfRow = (id: string) => {
    const row = rows.find((candidate) => getRowId(candidate) === id)
    return (row && getRowName?.(row)) || labels.reorderRow
  }
  const reorder = useReorder({
    ids: topIds,
    onReorder,
    nameOf: nameOfRow,
    describe: labels.moved,
    root: bodyRef,
  })

  // Skeleton rows: as many as the last result had (at most 15), or 10 on the first load.
  const [lastCount, setLastCount] = React.useState(0)
  if (!loading && rows.length > 0 && rows.length !== lastCount) setLastCount(rows.length)
  const skeletonCount = lastCount > 0 ? Math.min(lastCount, 15) : 10

  // Filter panel and toolbar.
  const showPanel = interactive && filterPanel !== undefined
  const [panelOpen, setPanelOpen] = useControllable(
    filterPanel?.open,
    filterPanel?.defaultOpen ?? true,
    filterPanel?.onOpenChange,
  )
  const showColumnMenu = interactive && (columnMenu ?? columns.length >= 4)
  const settingsColumns = inOrder.map((column) => ({
    id: column.id,
    header: column.header,
    fixed: column.type === "actions",
  }))
  const settingsButton =
    interactive && columnSettings ? (
      <TableColumnSettings
        columns={settingsColumns}
        state={columnState}
        labels={labels}
        onChange={setColumnState}
        settingsLabel={columnSettingsLabel}
      />
    ) : undefined
  const showToolbar = toolbar !== undefined || showPanel || settingsButton !== undefined

  const toggleExpanded = (id: string) =>
    setExpandedIds(expanded.has(id) ? expandedIds.filter((x) => x !== id) : [...expandedIds, id])

  const rowStyle = { "--row-h": densityValue[density] } as React.CSSProperties

  const stickyLeft = (left: number | undefined, extra?: string) =>
    left === undefined ? undefined : cn("sticky z-1", extra)

  const empty = !loading && rows.length === 0
  const hasHeaderTitle = title !== undefined || description !== undefined

  return (
    <div data-slot="table" data-variant={variant} className={cn("flex min-w-0 flex-col gap-small", className)}>
      {hasHeaderTitle && (
        <div className="flex flex-col gap-xxsmall">
          {title && <h2 className="text-title-medium font-semibold text-on-surface">{title}</h2>}
          {description && <p className="text-body-medium text-on-surface-variant">{description}</p>}
        </div>
      )}
      <div
        data-slot="table-card"
        className="flex min-w-0 overflow-hidden rounded-md border border-outline-variant bg-surface-container-lowest"
      >
        {showPanel && panelOpen && filterPanel && <TableFilterPanel {...filterPanel} />}
        <div className="flex min-w-0 flex-1 flex-col">
          {showToolbar && (
            <TableToolbar
              {...toolbar}
              columnSettings={settingsButton}
              filterPanel={
                showPanel
                  ? { open: panelOpen, onOpenChange: setPanelOpen, label: filterPanel?.toggleLabel ?? "Filters" }
                  : undefined
              }
            />
          )}
          <div
            ref={scrollerRef}
            data-slot="table-scroller"
            // A scrolling region has to be reachable by keyboard.
            tabIndex={0}
            role="region"
            aria-label={label}
            className={cn(
              "min-w-0 overflow-auto outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary",
            )}
            style={{ maxHeight }}
          >
            <table
              aria-busy={loading || undefined}
              aria-label={label}
              style={{ ...rowStyle, minWidth: minTableWidth }}
              className="w-full table-fixed border-separate border-spacing-0 text-left"
            >
              <colgroup>
                {reorderable && <col style={{ width: controlWidth }} />}
                {hasExpand && <col style={{ width: controlWidth }} />}
                {selectable && <col style={{ width: controlWidth }} />}
                {shown.map((column) => (
                  <col key={column.id} style={{ width: widthOf(column) }} />
                ))}
              </colgroup>
              <thead>
                <tr className="h-(--row-h)">
                  {reorderable && (
                    <th scope="col" style={{ left: controlOffsets.drag }} className={headControlClass}>
                      <span className="sr-only">{labels.reorderRow}</span>
                    </th>
                  )}
                  {hasExpand && (
                    <th scope="col" style={{ left: controlOffsets.expand }} className={headControlClass}>
                      <span className="sr-only">{labels.expandRow}</span>
                    </th>
                  )}
                  {selectable && (
                    <th
                      scope="col"
                      style={{ left: controlOffsets.select }}
                      className={cn(headControlClass, "border-r")}
                    >
                      <div className="flex h-full items-center px-xsmall">
                        <Checkbox
                          label={<span className="sr-only">{labels.selectAll}</span>}
                          checked={allOnPage}
                          indeterminate={someOnPage}
                          disabled={selectableIds.length === 0 || loading}
                          onCheckedChange={toggleAll}
                        />
                      </div>
                    </th>
                  )}
                  {shown.map((column) => (
                    <HeaderCell
                      key={column.id}
                      column={column}
                      sort={sort}
                      onSort={() => setSort(nextSort(sort, column.id))}
                      labels={labels}
                      pinned={isPinned(column)}
                      left={lefts.get(column.id)}
                      lastPinned={column.id === lastPinnedId}
                      menu={showColumnMenu && column.type !== "actions"}
                      resizable={interactive && column.type !== "actions"}
                      width={widthOf(column)}
                      onResize={(width) => setColumnWidth(column.id, width)}
                      onPinChange={(pinned) =>
                        setColumnState({
                          ...columnState,
                          pinned: pinned
                            ? [...columnState.pinned, column.id]
                            : columnState.pinned.filter((id) => id !== column.id),
                          // A pinned column needs a width to hold the ones after it in place.
                          widths: { ...columnState.widths },
                        })
                      }
                      onAutosize={() => autosize([column.id])}
                      onAutosizeAll={() => autosize(shown.map((c) => c.id))}
                      onReset={resetColumns}
                    />
                  ))}
                </tr>
                {showBanner && (
                  <tr>
                    <td colSpan={colCount} className="border-b border-outline-variant bg-surface-container-lowest p-0">
                      <div
                        role="status"
                        className="flex h-8 items-center gap-xxsmall px-xsmall text-body-medium text-on-surface"
                      >
                        {allResultsSelected && totalRows !== undefined ? (
                          <>
                            <span>{labels.allSelected(totalRows)}</span>
                            <button
                              type="button"
                              className={cn(
                                "cursor-pointer rounded-xs text-label-large font-semibold text-primary hover:underline",
                                focusRing,
                              )}
                              onClick={() => {
                                setAllResultsSelected(false)
                                setSelectedIds([])
                              }}
                            >
                              {labels.clearSelection}
                            </button>
                          </>
                        ) : (
                          <>
                            <span>{labels.pageSelected(selectableIds.length)}</span>
                            <button
                              type="button"
                              className={cn(
                                "cursor-pointer rounded-xs text-label-large font-semibold text-primary hover:underline",
                                focusRing,
                              )}
                              onClick={() => setAllResultsSelected(true)}
                            >
                              {labels.selectAllResults(totalRows ?? 0)}
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </thead>
              <tbody ref={bodyRef}>
                {loading &&
                  Array.from({ length: skeletonCount }, (_, index) => (
                    <tr
                      key={index}
                      className={cn(
                        "h-(--row-h)",
                        index % 2 === 1 ? "bg-surface-container-low" : "bg-surface-container-lowest",
                      )}
                    >
                      {Array.from({ length: controlCount }, (_, i) => (
                        <td key={`c${i}`} className="border-b border-outline-variant" />
                      ))}
                      {shown.map((column) => (
                        <td key={column.id} className="border-b border-outline-variant p-0">
                          <div className="flex h-full items-center px-xsmall">
                            <Skeleton className="h-3 w-full max-w-21" />
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                {empty && (
                  <tr>
                    <td colSpan={colCount} className="p-0">
                      <div className="flex min-h-60 flex-col items-center justify-center gap-xsmall px-large py-xlarge text-center">
                        <span className="text-label-large font-semibold text-on-surface">{labels.noResults}</span>
                        {filtered && (
                          <span className="text-body-medium text-on-surface">{labels.noResultsFiltered}</span>
                        )}
                        {emptyAction}
                      </div>
                    </td>
                  </tr>
                )}
                {!loading &&
                  flat.map((item, index) => {
                    const { row, id, level } = item
                    const name = getRowName?.(row)
                    const isSelected = selected.has(id)
                    const isOpen = expanded.has(id)
                    const toggles = canToggle(item)
                    const detail = isOpen && detailOf(row)
                    const detailId = `${tableId}-detail-${id}`
                    const dragProps = onReorder && level === 0 ? reorder.itemProps(id) : undefined
                    return (
                      <React.Fragment key={id}>
                        <tr
                          data-slot="table-row"
                          data-row-id={id}
                          data-selected={isSelected ? "" : undefined}
                          data-level={level}
                          {...dragProps}
                          className={cn(
                            "group/row h-(--row-h)",
                            index % 2 === 1 ? "bg-surface-container-low" : "bg-surface-container-lowest",
                            "not-data-selected:hover:bg-surface-state-hover data-selected:bg-surface-state-selected",
                            // Figma's dragging row is lifted with an elevation, on the selected surface.
                            "data-dragging:relative data-dragging:z-2 data-dragging:bg-surface-state-selected data-dragging:shadow-[0_2px_8px_rgb(0_0_0/0.1)]",
                          )}
                        >
                          {reorderable && (
                            <td style={{ left: controlOffsets.drag }} className={bodyControlClass}>
                              {level === 0 && (
                                <div className="flex h-full items-center justify-center">
                                  <button
                                    type="button"
                                    aria-label={name ? `${labels.reorderRow}: ${name}` : labels.reorderRow}
                                    aria-describedby={hintId}
                                    {...reorder.handleProps(id)}
                                    className={cn(
                                      "inline-flex size-6 cursor-grab items-center justify-center rounded-xs text-on-surface-variant hover:text-on-surface active:cursor-grabbing",
                                      focusRing,
                                    )}
                                  >
                                    <GripVertical aria-hidden className="size-4" />
                                  </button>
                                </div>
                              )}
                            </td>
                          )}
                          {hasExpand && (
                            <td style={{ left: controlOffsets.expand }} className={bodyControlClass}>
                              {toggles && (
                                <div className="flex h-full items-center justify-center">
                                  <button
                                    type="button"
                                    aria-expanded={isOpen}
                                    aria-controls={detail ? detailId : undefined}
                                    aria-label={`${isOpen ? labels.collapseRow : labels.expandRow}${name ? `: ${name}` : ""}`}
                                    onClick={() => toggleExpanded(id)}
                                    className={cn(
                                      "inline-flex size-6 cursor-pointer items-center justify-center rounded-xs text-on-surface-variant hover:bg-surface-overlay-neutral-10",
                                      focusRing,
                                    )}
                                  >
                                    {isOpen ? (
                                      <ChevronDown aria-hidden className="size-4" />
                                    ) : (
                                      <ChevronRight aria-hidden className="size-4" />
                                    )}
                                  </button>
                                </div>
                              )}
                            </td>
                          )}
                          {selectable && (
                            <td style={{ left: controlOffsets.select }} className={cn(bodyControlClass, "border-r")}>
                              <div className="flex h-full items-center px-xsmall">
                                <Checkbox
                                  label={
                                    <span className="sr-only">
                                      {name ? `${labels.selectRow}: ${name}` : labels.selectRow}
                                    </span>
                                  }
                                  checked={isSelected}
                                  onCheckedChange={(checked) => toggleRow(id, checked)}
                                />
                              </div>
                            </td>
                          )}
                          {shown.map((column) => (
                            <td
                              key={column.id}
                              data-column-id={column.id}
                              style={{ left: lefts.get(column.id) }}
                              className={cn(
                                "h-(--row-h) border-b border-outline-variant bg-inherit p-0",
                                stickyLeft(lefts.get(column.id)),
                                column.id === lastPinnedId && "border-r",
                                "group-data-[drop=before]/row:shadow-[inset_0_2px_0_0_var(--color-primary)] group-data-[drop=after]/row:shadow-[inset_0_-2px_0_0_var(--color-primary)]",
                              )}
                            >
                              <div
                                data-cell-content
                                className="flex h-full min-w-0 items-center gap-xsmall overflow-hidden px-xsmall"
                                style={
                                  column.id === firstDataId && level > 0 ? { paddingLeft: 8 + level * 16 } : undefined
                                }
                              >
                                {renderCell({ column, row, rowName: name, actionSlotCount: slotCount, labels })}
                              </div>
                            </td>
                          ))}
                        </tr>
                        {detail && renderExpanded && (
                          <tr data-slot="table-expanded-row">
                            <td
                              id={detailId}
                              colSpan={colCount}
                              className="border-b border-outline-variant bg-surface-container-lowest p-medium"
                            >
                              {renderExpanded(row)}
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    )
                  })}
              </tbody>
            </table>
          </div>
          <span role="status" className="sr-only">
            {loading ? labels.loading : reorder.announcement}
          </span>
          {onReorder && (
            <span id={hintId} className="sr-only">
              {labels.reorderHint}
            </span>
          )}
          {((pagination && !(rows.length === 0 && !filtered && !loading)) || (selectable && selectedCount > 0)) && (
            <div data-slot="table-footer" className="flex shrink-0 items-center border-t border-outline-variant">
              {selectable && selectedCount > 0 && (
                <span aria-live="polite" className="px-medium text-body-medium text-on-surface">
                  {labels.selected(selectedCount)}
                </span>
              )}
              {pagination && !(rows.length === 0 && !filtered && !loading) && (
                <Paginator {...pagination} className={cn("min-w-0 flex-1 border-t-0", pagination.className)} />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const headControlClass = "sticky top-0 z-20 h-(--row-h) border-y border-outline-variant bg-surface-chrome p-0"
const bodyControlClass = "sticky z-1 h-(--row-h) border-b border-outline-variant bg-inherit p-0"

function HeaderCell<Row>({
  column,
  sort,
  onSort,
  labels,
  pinned,
  left,
  lastPinned,
  menu,
  resizable,
  width,
  onResize,
  onPinChange,
  onAutosize,
  onAutosizeAll,
  onReset,
}: {
  column: TableColumn<Row>
  sort: TableSort
  onSort: () => void
  labels: TableLabels
  pinned: boolean
  left: number | undefined
  lastPinned: boolean
  menu: boolean
  resizable: boolean
  width: number | undefined
  onResize: (width: number) => void
  onPinChange: (pinned: boolean) => void
  onAutosize: () => void
  onAutosizeAll: () => void
  onReset: () => void
}) {
  const sorted = sort?.columnId === column.id ? sort.direction : null
  const sortable = Boolean(column.sortable)
  const cellRef = React.useRef<HTMLTableCellElement>(null)
  const labelId = React.useId()
  const drag = React.useRef<{ x: number; width: number } | null>(null)
  const minWidth = column.minWidth ?? resizeMin

  const startResize = (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, width: cellRef.current?.getBoundingClientRect().width ?? width ?? minWidth }
  }

  return (
    <th
      ref={cellRef}
      scope="col"
      data-column-id={column.id}
      data-sorted={sorted ?? undefined}
      // The header's own text names it, not the buttons and the resize handle inside it.
      aria-labelledby={labelId}
      aria-sort={sortable ? (sorted ?? "none") : undefined}
      style={{ left }}
      onClick={sortable ? onSort : undefined}
      className={cn(
        "group/header sticky top-0 h-(--row-h) border-y border-outline-variant bg-surface-chrome p-0 text-left",
        pinned ? "z-20" : "z-10",
        lastPinned && "border-r",
      )}
    >
      <div
        data-cell-content
        className="relative flex h-full min-w-0 items-center gap-xxsmall overflow-hidden pr-xsmall pl-xsmall"
      >
        {sortable ? (
          <button
            id={labelId}
            type="button"
            className={cn(
              "min-w-0 cursor-pointer truncate rounded-xs text-left text-label-large font-semibold text-on-surface",
              focusRing,
            )}
          >
            {column.header}
          </button>
        ) : (
          <span id={labelId} className="min-w-0 truncate text-label-large font-semibold text-on-surface">
            {column.header}
          </span>
        )}
        {column.info && (
          <Tooltip content={column.info}>
            <button
              type="button"
              aria-label={`About ${column.header}`}
              onClick={(event) => event.stopPropagation()}
              className={cn(
                "inline-flex size-4 shrink-0 cursor-help items-center justify-center rounded-xs text-on-surface-variant",
                focusRing,
              )}
            >
              <Info aria-hidden className="size-4" />
            </button>
          </Tooltip>
        )}
        {sorted && (
          <span aria-hidden className="shrink-0 text-primary [&_svg]:size-4">
            {sorted === "ascending" ? <ArrowUp /> : <ArrowDown />}
          </span>
        )}
        {menu && (
          <span className="ml-auto flex shrink-0 items-center">
            <TableHeaderMenu
              header={column.header}
              pinned={pinned}
              labels={labels}
              onPinChange={onPinChange}
              onAutosize={onAutosize}
              onAutosizeAll={onAutosizeAll}
              onReset={onReset}
            />
          </span>
        )}
      </div>
      {resizable && (
        <div
          role="separator"
          tabIndex={0}
          aria-orientation="vertical"
          aria-label={`${labels.resizeColumn}: ${column.header}`}
          aria-valuenow={width}
          aria-valuemin={minWidth}
          onClick={(event) => event.stopPropagation()}
          onPointerDown={startResize}
          onPointerMove={(event) => {
            if (drag.current) onResize(Math.max(minWidth, drag.current.width + event.clientX - drag.current.x))
          }}
          onPointerUp={() => {
            drag.current = null
          }}
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
            event.preventDefault()
            const current = width ?? cellRef.current?.getBoundingClientRect().width ?? minWidth
            onResize(Math.max(minWidth, current + (event.key === "ArrowRight" ? 8 : -8)))
          }}
          // Figma draws a 1x16 divider at the right edge. The hit area is wider.
          className="absolute inset-y-0 right-0 z-1 w-2 cursor-col-resize touch-none outline-none after:absolute after:inset-y-2 after:right-0 after:w-px after:bg-outline-variant hover:after:bg-primary focus-visible:after:w-0.5 focus-visible:after:bg-primary"
        />
      )}
    </th>
  )
}

export { Table }
export { TableFilterOptions } from "@/components/ui/table-filter-panel"
export type { TableProps }
export type {
  TableColumn,
  TableColumnState,
  TableDensity,
  TableLabels,
  TableRowAction,
  TableSort,
} from "@/components/ui/table-types"
export type { TableToolbarFilter, TableToolbarProps } from "@/components/ui/table-toolbar"
export type { TableFilterGroup, TableFilterOption, TableFilterPanelProps } from "@/components/ui/table-filter-panel"
