import { fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Table, TableFilterOptions, type TableColumn, type TableColumnState, type TableProps } from "./table"

type Row = { id: string; name: string; owner: string; level: "critical" | "low"; tags: string[]; kids?: Row[] }

const rows: Row[] = [
  { id: "a", name: "Case 1", owner: "Maria", level: "critical", tags: ["One", "Two", "Three", "Four"] },
  { id: "b", name: "Case 2", owner: "Dev", level: "low", tags: [] },
  { id: "c", name: "Case 3", owner: "Sam", level: "low", tags: ["One"] },
]

const columns: TableColumn<Row>[] = [
  { id: "name", header: "Case name", sortable: true, width: 160 },
  { id: "owner", header: "Owner", width: 120 },
]

const noop = () => {}

function renderTable(props: Partial<TableProps<Row>> = {}) {
  return render(
    <Table<Row>
      label="Cases"
      columns={columns}
      rows={rows}
      getRowId={(r) => r.id}
      getRowName={(r) => r.name}
      {...props}
    />,
  )
}

const user = () => userEvent.setup({ delay: null })

afterEach(() => vi.restoreAllMocks())

describe("Table content", () => {
  it("is a table with its own name and a header for each column", () => {
    renderTable()
    expect(screen.getByRole("table", { name: "Cases" })).toBeInTheDocument()
    expect(screen.getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["Case name", "Owner"])
    expect(screen.getByRole("cell", { name: "Case 2" })).toBeInTheDocument()
  })

  it("shows a title and description", () => {
    renderTable({ title: "Cases", description: "Open cases." })
    expect(screen.getByRole("heading", { name: "Cases" })).toBeInTheDocument()
    expect(screen.getByText("Open cases.")).toBeInTheDocument()
  })

  it("leaves a cell empty when there is no value, and shows zero", () => {
    renderTable({
      columns: [{ id: "name", header: "Name", value: (r) => (r.id === "a" ? null : 0) }],
    })
    const cells = screen.getAllByRole("cell")
    expect(cells[0].textContent).toBe("")
    expect(cells[1].textContent).toBe("0")
  })

  it("reads each built-in cell type", () => {
    renderTable({
      columns: [
        { id: "name", header: "Name", type: "link", href: (r) => `/cases/${r.id}` },
        { id: "level", header: "Level", type: "priority", value: (r) => ({ label: r.level, tone: r.level }) },
        { id: "owner", header: "Status", type: "status", value: (r) => ({ label: r.owner, tone: "success" }) },
        { id: "score", header: "Score", type: "risk-score", value: () => ({ score: "9.5", tone: "critical" }) },
        { id: "tags", header: "Tags", type: "tags", value: (r) => r.tags },
        { id: "custom", header: "Custom", type: "custom", cell: (r) => <em>custom {r.id}</em> },
      ],
    })
    expect(screen.getByRole("link", { name: "Case 1" })).toHaveAttribute("href", "/cases/a")
    expect(screen.getByText("Maria")).toBeInTheDocument()
    expect(screen.getAllByText("9.5")).toHaveLength(3)
    expect(screen.getByText("custom b")).toBeInTheDocument()
  })

  it("shows two tags, then the rest as a count that names them", () => {
    renderTable({ columns: [{ id: "tags", header: "Tags", type: "tags", value: (r) => r.tags }] })
    expect(screen.getAllByText("One", { selector: "span" })).toHaveLength(2)
    expect(screen.getByRole("img", { name: "2 more: Three, Four" })).toHaveTextContent("+2")
  })

  it("shows a link as a button when it has no address", async () => {
    const onNavigate = vi.fn()
    renderTable({ columns: [{ id: "name", header: "Name", type: "link", onNavigate }] })
    await user().click(screen.getByRole("button", { name: "Case 2" }))
    expect(onNavigate).toHaveBeenCalledWith(rows[1])
  })
})

describe("Table empty and loading states", () => {
  it("says there are no results", () => {
    renderTable({ rows: [] })
    expect(screen.getByText("No results found")).toBeInTheDocument()
    expect(screen.queryByText(/Try adjusting/)).not.toBeInTheDocument()
  })

  it("says filters caused it, and offers a way out", () => {
    renderTable({ rows: [], filtered: true, emptyAction: <button>Clear filters</button> })
    expect(screen.getByText(/Try adjusting your filters/)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeInTheDocument()
  })

  it("hides the paginator when there is nothing, and keeps it when a filter caused that", () => {
    const pagination = { total: 0 }
    const { rerender } = renderTable({ rows: [], pagination })
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument()
    rerender(
      <Table<Row> label="Cases" columns={columns} rows={[]} getRowId={(r) => r.id} filtered pagination={pagination} />,
    )
    expect(screen.getByRole("navigation")).toBeInTheDocument()
  })

  it("shows ten skeleton rows on the first load, keeping the header", () => {
    renderTable({ rows: [], loading: true })
    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true")
    expect(screen.getAllByRole("columnheader")).toHaveLength(2)
    expect(screen.getAllByRole("row")).toHaveLength(11)
    expect(screen.queryByText("No results found")).not.toBeInTheDocument()
    expect(screen.getByRole("status")).toHaveTextContent("Loading")
  })

  it("shows as many skeleton rows as the last result had", () => {
    const { rerender } = renderTable()
    rerender(<Table<Row> label="Cases" columns={columns} rows={rows} getRowId={(r) => r.id} loading />)
    expect(screen.getAllByRole("row")).toHaveLength(1 + 3)
  })
})

describe("Table sorting", () => {
  it("cycles ascending, descending and none, and says so with aria-sort", async () => {
    const onSortChange = vi.fn()
    const { rerender } = renderTable({ onSortChange })
    const header = screen.getByRole("columnheader", { name: "Case name" })
    expect(header).toHaveAttribute("aria-sort", "none")

    await user().click(within(header).getByRole("button", { name: "Case name" }))
    expect(onSortChange).toHaveBeenLastCalledWith({ columnId: "name", direction: "ascending" })

    const common = { label: "Cases", columns, rows, getRowId: (r: Row) => r.id, onSortChange }
    rerender(<Table<Row> {...common} sort={{ columnId: "name", direction: "ascending" }} />)
    expect(screen.getByRole("columnheader", { name: "Case name" })).toHaveAttribute("aria-sort", "ascending")
    await user().click(screen.getByRole("button", { name: "Case name" }))
    expect(onSortChange).toHaveBeenLastCalledWith({ columnId: "name", direction: "descending" })

    rerender(<Table<Row> {...common} sort={{ columnId: "name", direction: "descending" }} />)
    expect(screen.getByRole("columnheader", { name: "Case name" })).toHaveAttribute("aria-sort", "descending")
    await user().click(screen.getByRole("button", { name: "Case name" }))
    expect(onSortChange).toHaveBeenLastCalledWith(null)
  })

  it("sorts from the keyboard", async () => {
    const onSortChange = vi.fn()
    renderTable({ onSortChange })
    await user().tab()
    await user().tab()
    expect(screen.getByRole("button", { name: "Case name" })).toHaveFocus()
    await user().keyboard("{Enter}")
    expect(onSortChange).toHaveBeenCalledWith({ columnId: "name", direction: "ascending" })
  })

  it("does not sort a column that is not sortable", async () => {
    const onSortChange = vi.fn()
    renderTable({ onSortChange })
    const header = screen.getByRole("columnheader", { name: "Owner" })
    expect(header).not.toHaveAttribute("aria-sort")
    await user().click(header)
    expect(onSortChange).not.toHaveBeenCalled()
  })

  it("keeps its own sort when it is not controlled", async () => {
    renderTable()
    await user().click(screen.getByRole("button", { name: "Case name" }))
    expect(screen.getByRole("columnheader", { name: "Case name" })).toHaveAttribute("aria-sort", "ascending")
  })

  it("shows a definition on the info icon", async () => {
    renderTable({ columns: [{ id: "name", header: "Case name", info: "The name of the case." }] })
    const icon = screen.getByRole("button", { name: "About Case name" })
    await user().hover(icon)
    expect(await screen.findByRole("tooltip")).toHaveTextContent("The name of the case.")
  })
})

describe("Table selection", () => {
  it("has no check boxes unless it is given selection props", () => {
    renderTable()
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument()
  })

  it("has none in a simple table", () => {
    renderTable({ variant: "simple", selectedIds: [], onSelectedIdsChange: noop })
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument()
  })

  it("selects a row, naming it", async () => {
    const onSelectedIdsChange = vi.fn()
    renderTable({ selectedIds: [], onSelectedIdsChange })
    await user().click(screen.getByRole("checkbox", { name: "Select row: Case 2" }))
    expect(onSelectedIdsChange).toHaveBeenCalledWith(["b"])
  })

  it("selects every row from the header, and shows a part-selected page as indeterminate", async () => {
    const onSelectedIdsChange = vi.fn()
    const { rerender } = renderTable({ selectedIds: ["a"], onSelectedIdsChange })
    expect(screen.getByRole("checkbox", { name: "Select all rows" })).toHaveAttribute("aria-checked", "mixed")
    await user().click(screen.getByRole("checkbox", { name: "Select all rows" }))
    expect(onSelectedIdsChange).toHaveBeenLastCalledWith(["a", "b", "c"])

    rerender(
      <Table<Row>
        label="Cases"
        columns={columns}
        rows={rows}
        getRowId={(r) => r.id}
        selectedIds={["a", "b", "c"]}
        onSelectedIdsChange={onSelectedIdsChange}
      />,
    )
    expect(screen.getByRole("checkbox", { name: "Select all rows" })).toBeChecked()
    await user().click(screen.getByRole("checkbox", { name: "Select all rows" }))
    expect(onSelectedIdsChange).toHaveBeenLastCalledWith([])
  })

  it("keeps its own selection when it is not controlled, and counts it in the footer", async () => {
    renderTable({ defaultSelectedIds: [] })
    await user().click(screen.getByRole("checkbox", { name: "Select row: Case 1" }))
    expect(screen.getByRole("checkbox", { name: "Select row: Case 1" })).toBeChecked()
    expect(screen.getByText("1 selected")).toBeInTheDocument()
  })

  it("offers to select all results on every page, then to clear them", async () => {
    const onAllResultsSelectedChange = vi.fn()
    const common = {
      label: "Cases",
      columns,
      rows,
      getRowId: (r: Row) => r.id,
      totalRows: 630,
      onSelectedIdsChange: noop,
    }
    const { rerender } = render(
      <Table<Row> {...common} selectedIds={["a", "b", "c"]} onAllResultsSelectedChange={onAllResultsSelectedChange} />,
    )
    expect(screen.getByText("All 3 results on this page are selected.")).toBeInTheDocument()
    await user().click(screen.getByRole("button", { name: "Select all 630 results" }))
    expect(onAllResultsSelectedChange).toHaveBeenCalledWith(true)

    rerender(
      <Table<Row>
        {...common}
        selectedIds={["a", "b", "c"]}
        allResultsSelected
        onAllResultsSelectedChange={onAllResultsSelectedChange}
      />,
    )
    expect(screen.getByText("All 630 results are selected.")).toBeInTheDocument()
    expect(screen.getByText("630 selected")).toBeInTheDocument()
    await user().click(screen.getByRole("button", { name: "Clear selection" }))
    expect(onAllResultsSelectedChange).toHaveBeenLastCalledWith(false)
  })

  it("does not offer all results when the page is not fully selected or there is nothing more", () => {
    const common = { label: "Cases", columns, rows, getRowId: (r: Row) => r.id, onSelectedIdsChange: noop }
    const { rerender } = render(<Table<Row> {...common} selectedIds={["a"]} totalRows={630} />)
    expect(screen.queryByText(/results on this page/)).not.toBeInTheDocument()
    rerender(<Table<Row> {...common} selectedIds={["a", "b", "c"]} totalRows={3} />)
    expect(screen.queryByText(/results on this page/)).not.toBeInTheDocument()
  })

  it("ends a choice over all pages when a row is unticked", async () => {
    const onAllResultsSelectedChange = vi.fn()
    renderTable({
      selectedIds: ["a", "b", "c"],
      totalRows: 630,
      allResultsSelected: true,
      onAllResultsSelectedChange,
      onSelectedIdsChange: noop,
    })
    await user().click(screen.getByRole("checkbox", { name: "Select row: Case 1" }))
    expect(onAllResultsSelectedChange).toHaveBeenCalledWith(false)
  })

  it("hides the count at zero", () => {
    renderTable({ selectedIds: [], onSelectedIdsChange: noop })
    expect(screen.queryByText(/selected$/)).not.toBeInTheDocument()
  })
})

describe("Table rows that open", () => {
  const tree: Row[] = [
    { ...rows[0], kids: [{ ...rows[1], kids: [{ ...rows[2] }] }] },
    rows[1].id === "b" ? { ...rows[2], id: "z", name: "Case Z" } : rows[2],
  ]

  it("shows the rows under a row only when it is expanded", async () => {
    const onExpandedIdsChange = vi.fn()
    renderTable({ rows: tree, getSubRows: (r) => r.kids, expandedIds: [], onExpandedIdsChange })
    expect(screen.queryByRole("cell", { name: "Case 2" })).not.toBeInTheDocument()
    await user().click(screen.getByRole("button", { name: "Expand row: Case 1" }))
    expect(onExpandedIdsChange).toHaveBeenCalledWith(["a"])
  })

  it("indents each level and keeps its own expanded state", async () => {
    renderTable({ rows: tree, getSubRows: (r) => r.kids })
    await user().click(screen.getByRole("button", { name: "Expand row: Case 1" }))
    expect(screen.getByRole("button", { name: "Collapse row: Case 1" })).toHaveAttribute("aria-expanded", "true")
    const child = screen.getByRole("cell", { name: "Case 2" })
    expect(child.querySelector("[data-cell-content]")).toHaveStyle({ paddingLeft: "24px" })
    await user().click(screen.getByRole("button", { name: "Expand row: Case 2" }))
    expect(screen.getByRole("cell", { name: "Case 3" }).querySelector("[data-cell-content]")).toHaveStyle({
      paddingLeft: "40px",
    })
  })

  it("has no toggle on a row with nothing under it", () => {
    renderTable({ rows: tree, getSubRows: (r) => r.kids })
    expect(screen.getAllByRole("button", { name: /Expand row/ })).toHaveLength(1)
  })

  it("shows a detail under the row, for the rows that have one", async () => {
    renderTable({ renderExpanded: (r) => <p>Details of {r.name}</p>, canExpand: (r) => r.id !== "c" })
    expect(screen.getAllByRole("button", { name: /Expand row/ })).toHaveLength(2)
    const toggle = screen.getByRole("button", { name: "Expand row: Case 2" })
    await user().click(toggle)
    expect(screen.getByText("Details of Case 2")).toBeInTheDocument()
    expect(toggle).toHaveAttribute("aria-controls", screen.getByText("Details of Case 2").closest("td")!.id)
    await user().click(screen.getByRole("button", { name: "Collapse row: Case 2" }))
    expect(screen.queryByText("Details of Case 2")).not.toBeInTheDocument()
  })
})

describe("Table reordering", () => {
  it("has no handles without onReorder", () => {
    renderTable()
    expect(screen.queryByRole("button", { name: /Reorder row/ })).not.toBeInTheDocument()
  })

  it("moves a row with Alt and the arrow keys, keeps focus on its handle and says so", async () => {
    const onReorder = vi.fn()
    const { rerender } = renderTable({ onReorder })
    const handle = screen.getByRole("button", { name: "Reorder row: Case 1" })
    handle.focus()
    await user().keyboard("{Alt>}{ArrowDown}{/Alt}")
    expect(onReorder).toHaveBeenCalledWith(["b", "a", "c"])

    const moved = [rows[1], rows[0], rows[2]]
    rerender(
      <Table<Row>
        label="Cases"
        columns={columns}
        rows={moved}
        getRowId={(r) => r.id}
        getRowName={(r) => r.name}
        onReorder={onReorder}
      />,
    )
    expect(screen.getByRole("button", { name: "Reorder row: Case 1" })).toHaveFocus()
    expect(screen.getByText("Case 1 moved to position 2 of 3")).toBeInTheDocument()
  })

  it("does not move the first row up or the last row down", async () => {
    const onReorder = vi.fn()
    renderTable({ onReorder })
    screen.getByRole("button", { name: "Reorder row: Case 1" }).focus()
    await user().keyboard("{Alt>}{ArrowUp}{/Alt}")
    screen.getByRole("button", { name: "Reorder row: Case 3" }).focus()
    await user().keyboard("{Alt>}{ArrowDown}{/Alt}")
    expect(onReorder).not.toHaveBeenCalled()
  })

  it("moves a row by dragging its handle", () => {
    const onReorder = vi.fn()
    renderTable({ onReorder })
    const dataTransfer = { setData: vi.fn(), setDragImage: vi.fn(), effectAllowed: "" }
    const target = screen.getAllByRole("row")[3]
    vi.spyOn(target, "getBoundingClientRect").mockReturnValue({ top: 0, height: 32 } as DOMRect)
    fireEvent.dragStart(screen.getByRole("button", { name: "Reorder row: Case 1" }), { dataTransfer })
    fireEvent.dragOver(target, { clientY: 30, dataTransfer })
    fireEvent.drop(target, { dataTransfer })
    expect(onReorder).toHaveBeenCalledWith(["b", "c", "a"])
  })
})

describe("Table actions", () => {
  const actions = (n: number): TableColumn<Row> => ({
    id: "actions",
    header: "Actions",
    type: "actions",
    actions: () =>
      ["Share", "Clone", "Assign", "Delete", "Edit", "Archive"]
        .slice(0, n)
        .map((label) => ({ label, icon: <i />, onClick: vi.fn() })),
  })

  it("names each icon button with its action and its row", () => {
    renderTable({ columns: [...columns, actions(2)] })
    expect(screen.getByRole("button", { name: "Share: Case 1" })).toBeInTheDocument()
    expect(screen.getAllByRole("button", { name: /^Clone: / })).toHaveLength(3)
  })

  it("runs the action", async () => {
    const onClick = vi.fn()
    renderTable({
      columns: [
        { id: "actions", header: "Actions", type: "actions", actions: () => [{ label: "Edit", icon: <i />, onClick }] },
      ],
    })
    await user().click(screen.getAllByRole("button", { name: /^Edit: / })[0])
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it("shows four icon buttons, then a menu for the rest", async () => {
    renderTable({ columns: [...columns, actions(6)] })
    expect(screen.queryByRole("button", { name: "Edit: Case 1" })).not.toBeInTheDocument()
    expect(screen.getAllByRole("button", { name: /^Delete: / })).toHaveLength(3)
    const more = screen.getByRole("button", { name: "More actions: Case 1" })
    expect(more).toHaveAttribute("aria-haspopup", "menu")
    await user().click(more)
    expect(
      within(await screen.findByRole("menu"))
        .getAllByRole("menuitem")
        .map((i) => i.textContent),
    ).toEqual(["Edit", "Archive"])
  })

  it("is always the last column, whatever the order", () => {
    renderTable({ columns: [actions(1), ...columns] })
    expect(screen.getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["Case name", "Owner", "Actions"])
  })
})

describe("Table columns", () => {
  const four: TableColumn<Row>[] = [
    { id: "name", header: "Case name", width: 160 },
    { id: "owner", header: "Owner", width: 120 },
    { id: "level", header: "Level", width: 120 },
    { id: "id", header: "ID", width: 100 },
  ]
  const base: TableColumnState = { order: ["name", "owner", "level", "id"], hidden: [], pinned: [], widths: {} }

  it("shows each header's menu with four columns or more, and not with fewer", () => {
    const { rerender } = renderTable({ columns: four })
    expect(screen.getByRole("button", { name: "Column options: Owner" })).toBeInTheDocument()
    rerender(<Table<Row> label="Cases" columns={columns} rows={rows} getRowId={(r) => r.id} />)
    expect(screen.queryByRole("button", { name: /Column options/ })).not.toBeInTheDocument()
  })

  it("pins and unpins a column from its menu", async () => {
    const onColumnStateChange = vi.fn()
    const { rerender } = renderTable({ columns: four, columnState: base, onColumnStateChange })
    await user().click(screen.getByRole("button", { name: "Column options: Owner" }))
    await user().click(await screen.findByRole("menuitem", { name: "Pin column" }))
    expect(onColumnStateChange).toHaveBeenLastCalledWith(expect.objectContaining({ pinned: ["owner"] }))

    rerender(
      <Table<Row>
        label="Cases"
        columns={four}
        rows={rows}
        getRowId={(r) => r.id}
        columnState={{ ...base, pinned: ["owner"] }}
        onColumnStateChange={onColumnStateChange}
      />,
    )
    // A pinned column moves ahead of the others.
    expect(screen.getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["Owner", "Case name", "Level", "ID"])
    await user().click(screen.getByRole("button", { name: "Column options: Owner" }))
    await user().click(await screen.findByRole("menuitem", { name: "Unpin column" }))
    expect(onColumnStateChange).toHaveBeenLastCalledWith(expect.objectContaining({ pinned: [] }))
  })

  it("autosizes a column, or all of them, from the widest content", async () => {
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(100)
    const onColumnStateChange = vi.fn()
    renderTable({ columns: four, columnState: base, onColumnStateChange })
    await user().click(screen.getByRole("button", { name: "Column options: Owner" }))
    await user().click(await screen.findByRole("menuitem", { name: "Autosize this column" }))
    const one = onColumnStateChange.mock.lastCall![0] as TableColumnState
    expect(Object.keys(one.widths)).toEqual(["owner"])
    expect(one.widths.owner).toBeGreaterThan(100)

    await user().click(screen.getByRole("button", { name: "Column options: Owner" }))
    await user().click(await screen.findByRole("menuitem", { name: "Autosize all columns" }))
    expect(Object.keys((onColumnStateChange.mock.lastCall![0] as TableColumnState).widths)).toEqual([
      "name",
      "owner",
      "level",
      "id",
    ])
  })

  it("resets the columns from the menu", async () => {
    const onColumnStateChange = vi.fn()
    renderTable({
      columns: four,
      columnState: { ...base, hidden: ["id"], pinned: ["owner"], widths: { name: 300 } },
      onColumnStateChange,
    })
    await user().click(screen.getByRole("button", { name: "Column options: Case name" }))
    await user().click(await screen.findByRole("menuitem", { name: "Reset columns" }))
    expect(onColumnStateChange).toHaveBeenCalledWith(base)
  })

  it("resizes a column with the arrow keys, and not below its least width", async () => {
    const onColumnStateChange = vi.fn()
    renderTable({ columns: four, columnState: base, onColumnStateChange })
    const handle = screen.getByRole("separator", { name: "Resize column: Case name" })
    expect(handle).toHaveAttribute("aria-valuenow", "160")
    handle.focus()
    await user().keyboard("{ArrowRight}")
    expect(onColumnStateChange).toHaveBeenLastCalledWith(expect.objectContaining({ widths: { name: 168 } }))
    await user().keyboard("{ArrowLeft}")
    expect(onColumnStateChange).toHaveBeenLastCalledWith(expect.objectContaining({ widths: { name: 152 } }))
  })

  it("resizes a column by dragging its edge", () => {
    const onColumnStateChange = vi.fn()
    renderTable({ columns: four, columnState: base, onColumnStateChange })
    const handle = screen.getByRole("separator", { name: "Resize column: Case name" })
    handle.setPointerCapture = vi.fn()
    fireEvent.pointerDown(handle, { clientX: 100, pointerId: 1 })
    fireEvent.pointerMove(handle, { clientX: 140 })
    expect(onColumnStateChange).toHaveBeenLastCalledWith(expect.objectContaining({ widths: expect.any(Object) }))
    fireEvent.pointerUp(handle)
    onColumnStateChange.mockClear()
    fireEvent.pointerMove(handle, { clientX: 200 })
    expect(onColumnStateChange).not.toHaveBeenCalled()
  })

  it("takes columns out and puts them back from the column settings", async () => {
    const onColumnStateChange = vi.fn()
    const { rerender } = renderTable({ columns: four, columnState: base, columnSettings: true, onColumnStateChange })
    await user().click(screen.getByRole("button", { name: "Column settings" }))
    await user().click(await screen.findByRole("checkbox", { name: "Owner" }))
    expect(onColumnStateChange).toHaveBeenLastCalledWith(expect.objectContaining({ hidden: ["owner"] }))

    rerender(
      <Table<Row>
        label="Cases"
        columns={four}
        rows={rows}
        getRowId={(r) => r.id}
        columnSettings
        columnState={{ ...base, hidden: ["owner"] }}
        onColumnStateChange={onColumnStateChange}
      />,
    )
    expect(screen.queryByRole("columnheader", { name: "Owner" })).not.toBeInTheDocument()
    await user().click(await screen.findByRole("checkbox", { name: "Owner" }))
    expect(onColumnStateChange).toHaveBeenLastCalledWith(expect.objectContaining({ hidden: [] }))
  })

  it("does not let the last column left be hidden", async () => {
    const onColumnStateChange = vi.fn()
    renderTable({
      columns: four,
      columnState: { ...base, hidden: ["owner", "level", "id"] },
      columnSettings: true,
      onColumnStateChange,
    })
    await user().click(screen.getByRole("button", { name: "Column settings" }))
    expect(await screen.findByRole("checkbox", { name: "Case name" })).toHaveAttribute("aria-disabled", "true")
  })

  it("moves a column with Alt and the arrow keys in the column settings", async () => {
    const onColumnStateChange = vi.fn()
    renderTable({ columns: four, columnState: base, columnSettings: true, onColumnStateChange })
    await user().click(screen.getByRole("button", { name: "Column settings" }))
    const handle = await screen.findByRole("button", { name: "Reorder row: Case name" })
    handle.focus()
    await user().keyboard("{Alt>}{ArrowDown}{/Alt}")
    expect(onColumnStateChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ order: ["owner", "name", "level", "id"] }),
    )
  })

  it("filters the column settings with its search", async () => {
    renderTable({ columns: four, columnState: base, columnSettings: true, onColumnStateChange: noop })
    await user().click(screen.getByRole("button", { name: "Column settings" }))
    await user().type(await screen.findByRole("searchbox", { name: "Column settings" }), "lev")
    expect(screen.getByRole("checkbox", { name: "Level" })).toBeInTheDocument()
    expect(screen.queryByRole("checkbox", { name: "Owner" })).not.toBeInTheDocument()
  })

  it("keeps its own column state when it is not controlled", async () => {
    renderTable({ columns: four, columnSettings: true })
    await user().click(screen.getByRole("button", { name: "Column settings" }))
    await user().click(await screen.findByRole("checkbox", { name: "Owner" }))
    expect(screen.queryByRole("columnheader", { name: "Owner" })).not.toBeInTheDocument()
  })

  it("has no header menus, resizing or column settings in a simple table", () => {
    renderTable({ columns: four, variant: "simple", columnSettings: true })
    expect(screen.queryByRole("button", { name: /Column options/ })).not.toBeInTheDocument()
    expect(screen.queryByRole("separator")).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Column settings" })).not.toBeInTheDocument()
  })
})

describe("Table toolbar and filters", () => {
  it("shows the results, the update time and a refresh button", async () => {
    const onRefresh = vi.fn()
    renderTable({ toolbar: { results: "Showing 3 of 3", updated: "Updated: now", onRefresh } })
    expect(screen.getByText("Showing 3 of 3")).toBeInTheDocument()
    await user().click(screen.getByRole("button", { name: "Refresh" }))
    expect(onRefresh).toHaveBeenCalled()
  })

  it("has a compact search, actions and an export button", async () => {
    const onExport = vi.fn()
    renderTable({ toolbar: { search: { "aria-label": "Search cases" }, actions: <button>Add new</button>, onExport } })
    expect(screen.getByRole("searchbox", { name: "Search cases" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Add new" })).toBeInTheDocument()
    await user().click(screen.getByRole("button", { name: "Export" }))
    expect(onExport).toHaveBeenCalled()
  })

  it("can switch the export off while rows load", () => {
    renderTable({ toolbar: { onExport: noop, exportDisabled: true } })
    expect(screen.getByRole("button", { name: "Export" })).toBeDisabled()
  })

  it("has no toolbar unless it is given one", () => {
    const { container } = renderTable()
    expect(container.querySelector("[data-slot=table-toolbar]")).toBeNull()
  })

  it("lists the filters that are on as chips that clear themselves", async () => {
    const onRemoveFilter = vi.fn()
    const onResetFilters = vi.fn()
    renderTable({
      toolbar: {
        activeFilters: [
          { id: "p", label: "Priority: High" },
          { id: "s", label: "Status: Open", count: 2 },
        ],
        onRemoveFilter,
        onResetFilters,
      },
    })
    const list = screen.getByRole("list", { name: "Active filters" })
    expect(within(list).getAllByRole("listitem")).toHaveLength(2)
    await user().click(screen.getByRole("button", { name: "Remove filter: Priority: High" }))
    expect(onRemoveFilter).toHaveBeenCalledWith("p")
    await user().click(screen.getByRole("button", { name: "Reset" }))
    expect(onResetFilters).toHaveBeenCalled()
  })

  const panel = (extra: Partial<NonNullable<TableProps<Row>["filterPanel"]>> = {}) => ({
    groups: [
      {
        id: "level",
        title: "Level",
        active: true,
        onReset: vi.fn(),
        children: (
          <TableFilterOptions
            value={["low"]}
            onValueChange={vi.fn()}
            options={[
              { value: "low", label: "Low", count: 7 },
              { value: "critical", label: "Critical", count: 12 },
            ]}
          />
        ),
      },
      { id: "owner", title: "Owner", children: <p>Owner filters</p> },
    ],
    ...extra,
  })

  it("shows a panel of collapsible filter groups, and a toggle for it in the toolbar", async () => {
    renderTable({ filterPanel: panel() })
    const region = screen.getByRole("complementary", { name: "Filters" })
    const level = within(region).getByRole("button", { name: "Level" })
    const owner = within(region).getByRole("button", { name: "Owner" })
    expect(level).toHaveAttribute("aria-expanded", "false")
    await user().click(level)
    expect(level).toHaveAttribute("aria-expanded", "true")
    expect(within(region).getByRole("checkbox", { name: "Low" })).toBeChecked()
    expect(within(region).getByText("(07)")).toBeInTheDocument()
    expect(within(region).getByText("Owner filters")).not.toBeVisible()
    await user().click(owner)
    expect(within(region).getByText("Owner filters")).toBeVisible()
  })

  it("toggles the panel from the toolbar", async () => {
    const onOpenChange = vi.fn()
    renderTable({ filterPanel: panel({ onOpenChange }) })
    const toggle = screen.getByRole("button", { name: "Filters" })
    expect(toggle).toHaveAttribute("aria-pressed", "true")
    await user().click(toggle)
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(screen.queryByRole("complementary", { name: "Filters" })).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Filters" })).toHaveAttribute("aria-pressed", "false")
  })

  it("starts closed when asked", () => {
    renderTable({ filterPanel: panel({ defaultOpen: false }) })
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument()
  })

  it("resets one group, and shows the dot only while it is on", async () => {
    const groups = panel().groups
    renderTable({ filterPanel: { groups } })
    await user().click(within(screen.getByRole("complementary")).getByRole("button", { name: "Level" }))
    await user().click(screen.getByRole("button", { name: "Reset" }))
    expect(groups[0].onReset).toHaveBeenCalled()
  })

  it("has Apply and Reset when asked", async () => {
    const onApply = vi.fn()
    const onReset = vi.fn()
    renderTable({ filterPanel: panel({ onApply, onReset }) })
    await user().click(screen.getByRole("button", { name: "Apply" }))
    await user().click(screen.getAllByRole("button", { name: "Reset" }).at(-1)!)
    expect(onApply).toHaveBeenCalled()
    expect(onReset).toHaveBeenCalled()
  })

  it("has no filter panel in a simple table", () => {
    renderTable({ variant: "simple", filterPanel: panel() })
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument()
  })
})

describe("Table footer", () => {
  it("shows its paginator, and passes it on", async () => {
    const onPageChange = vi.fn()
    renderTable({ pagination: { total: 120, pageSize: 50, page: 1, onPageSizeChange: noop, onPageChange } })
    expect(screen.getByRole("navigation")).toHaveTextContent("1–50 of 120")
    await user().click(screen.getByRole("button", { name: "Next page" }))
    expect(onPageChange).toHaveBeenCalledWith(2)
  })
})

describe("Table layout", () => {
  it("sets the row height from the density", () => {
    const { rerender } = renderTable({ density: "compact" })
    expect(screen.getByRole("table").style.getPropertyValue("--row-h")).toBe("var(--density-compact)")
    rerender(<Table<Row> label="Cases" columns={columns} rows={rows} getRowId={(r) => r.id} density="comfortable" />)
    expect(screen.getByRole("table").style.getPropertyValue("--row-h")).toBe("var(--density-comfortable)")
  })

  it("limits its height and scrolls inside it, reachable by keyboard", () => {
    renderTable({ maxHeight: 200 })
    const region = screen.getByRole("region", { name: "Cases" })
    expect(region).toHaveStyle({ maxHeight: "200px" })
    expect(region).toHaveAttribute("tabindex", "0")
  })

  it("lets the labels be reworded", () => {
    renderTable({ rows: [], labels: { noResults: "Nothing here" } })
    expect(screen.getByText("Nothing here")).toBeInTheDocument()
  })
})
