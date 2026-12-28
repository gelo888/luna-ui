"use client"

import { Copy, Pencil, Share2, Trash2, UserPlus } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu"
import {
  Table,
  TableFilterOptions,
  type TableColumn,
  type TableColumnState,
  type TableDensity,
  type TableSort,
} from "@/components/ui/table"

function Example({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-label-large text-on-surface-variant">{title}</h3>
      {note && <p className="text-body-small text-on-surface-variant">{note}</p>}
      {children}
    </div>
  )
}

type Case = {
  id: string
  name: string
  owner: string
  priority: "critical" | "high" | "medium" | "low"
  status: "info" | "warning" | "error" | "success" | "neutral"
  statusLabel: string
  score: number
  tags: string[]
  created: string
  parent?: string
  children?: Case[]
}

const owners = ["Maria Chen", "Dev Patel", "Sam Okafor", "Lena Fischer", "Tomás Rivera"]
const priorities: Case["priority"][] = ["critical", "high", "medium", "low"]
const statuses: { tone: Case["status"]; label: string }[] = [
  { tone: "error", label: "Open" },
  { tone: "warning", label: "In review" },
  { tone: "info", label: "Assigned" },
  { tone: "success", label: "Resolved" },
  { tone: "neutral", label: "Closed" },
]
const tagPool = ["Phishing", "Ransomware", "Endpoint", "Identity", "Cloud", "Email"]

const cases: Case[] = Array.from({ length: 40 }, (_, i) => {
  const status = statuses[i % statuses.length]
  return {
    id: `case-${4800 + i}`,
    name: `Case ${4800 + i}`,
    owner: owners[i % owners.length],
    priority: priorities[i % priorities.length],
    status: status.tone,
    statusLabel: status.label,
    score: Math.round((10 - ((i * 7) % 100) / 12) * 10) / 10,
    tags: tagPool.slice(0, (i % 4) + 1),
    created: new Date(2026, 8, 1 + (i % 28)).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  }
})

const toneForScore = (score: number) =>
  score >= 9 ? "critical" : score >= 7 ? "high" : score >= 4 ? "medium" : score >= 2 ? "low" : "minimal"

function baseColumns(withActions: boolean): TableColumn<Case>[] {
  const columns: TableColumn<Case>[] = [
    { id: "name", header: "Case name", type: "link", sortable: true, width: 160, onNavigate: () => {} },
    { id: "owner", header: "Owner", sortable: true, width: 160 },
    {
      id: "priority",
      header: "Priority",
      type: "priority",
      sortable: true,
      width: 140,
      value: (row) => ({ label: row.priority[0].toUpperCase() + row.priority.slice(1), tone: row.priority }),
    },
    {
      id: "status",
      header: "Status",
      type: "status",
      sortable: true,
      width: 140,
      value: (row) => ({ label: row.statusLabel, tone: row.status }),
    },
    {
      id: "score",
      header: "Risk score",
      type: "risk-score",
      sortable: true,
      width: 140,
      info: "A score from 0 to 10 that weighs severity, exposure and how many devices are affected.",
      value: (row) => ({ score: row.score.toFixed(1), tone: toneForScore(row.score) }),
    },
    { id: "tags", header: "Tags", type: "tags", width: 220, value: (row) => row.tags },
    { id: "created", header: "Created", sortable: true, width: 140 },
  ]
  if (withActions) {
    columns.push({
      id: "actions",
      header: "Actions",
      type: "actions",
      actions: (row) =>
        [
          { label: "Share", icon: <Share2 />, onClick: () => {} },
          { label: "Clone", icon: <Copy />, onClick: () => {} },
          { label: "Assign", icon: <UserPlus />, onClick: () => {} },
          { label: "Delete", icon: <Trash2 />, onClick: () => {} },
          { label: "Edit", icon: <Pencil />, onClick: () => {} },
        ].slice(row.priority === "low" ? 3 : 0),
    })
  }
  return columns
}

/** The table does not sort: the screen does, with whatever its data source needs. */
function sortRows(rows: Case[], sort: TableSort) {
  if (!sort) return rows
  const key = sort.columnId as keyof Case
  const dir = sort.direction === "ascending" ? 1 : -1
  return [...rows].sort((a, b) => String(a[key]).localeCompare(String(b[key]), undefined, { numeric: true }) * dir)
}

function InteractiveExample() {
  const [sort, setSort] = useState<TableSort>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)
  const [selected, setSelected] = useState<string[]>([])
  const [allSelected, setAllSelected] = useState(false)
  const [density, setDensity] = useState<TableDensity>("default")
  const [severity, setSeverity] = useState<string[]>([])
  const [query, setQuery] = useState("")
  const [state, setState] = useState<TableColumnState>({
    order: baseColumns(true).map((c) => c.id),
    hidden: [],
    pinned: [],
    widths: {},
  })

  const filtered = cases.filter(
    (c) =>
      (severity.length === 0 || severity.includes(c.priority)) && c.name.toLowerCase().includes(query.toLowerCase()),
  )
  const rows = sortRows(filtered, sort)

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-xsmall">
        <span className="text-body-medium text-on-surface-variant">Density</span>
        {(["compact", "default", "comfortable"] as const).map((d) => (
          <Button key={d} size="small" variant={density === d ? "primary" : "secondary"} onClick={() => setDensity(d)}>
            {d}
          </Button>
        ))}
      </div>
      <Table
        label="Cases"
        title="Cases"
        description="Open and recent cases across your tenants."
        columns={baseColumns(true)}
        rows={rows}
        getRowId={(row) => row.id}
        getRowName={(row) => row.name}
        density={density}
        maxHeight={420}
        sort={sort}
        onSortChange={setSort}
        selectedIds={selected}
        onSelectedIdsChange={setSelected}
        totalRows={filtered.length}
        allResultsSelected={allSelected}
        onAllResultsSelectedChange={setAllSelected}
        columnState={state}
        onColumnStateChange={setState}
        columnSettings
        filtered={severity.length > 0 || query.length > 0}
        emptyAction={
          <Button
            onClick={() => {
              setSeverity([])
              setQuery("")
            }}
          >
            Clear filters
          </Button>
        }
        toolbar={{
          results: `Showing ${Math.min(rows.length, pageSize)} of ${filtered.length}`,
          updated: "Updated: Sep 23, 2026 04:20 PM",
          onRefresh: () => {},
          search: { "aria-label": "Search cases", placeholder: "Search", onSearch: setQuery },
          actions: (
            <>
              <Menu>
                <MenuTrigger>Actions</MenuTrigger>
                <MenuContent align="end">
                  <MenuItem>Assign owner</MenuItem>
                  <MenuItem>Change priority</MenuItem>
                </MenuContent>
              </Menu>
              <Button>Add new</Button>
            </>
          ),
          onExport: () => {},
          activeFilters: severity.map((s) => ({ id: s, label: `Priority: ${s}` })),
          onRemoveFilter: (id) => setSeverity(severity.filter((s) => s !== id)),
          onResetFilters: () => setSeverity([]),
        }}
        filterPanel={{
          groups: [
            {
              id: "priority",
              title: "Priority",
              active: severity.length > 0,
              onReset: () => setSeverity([]),
              defaultExpanded: true,
              children: (
                <TableFilterOptions
                  value={severity}
                  onValueChange={setSeverity}
                  options={priorities.map((p) => ({
                    value: p,
                    label: p[0].toUpperCase() + p.slice(1),
                    count: cases.filter((c) => c.priority === p).length,
                  }))}
                />
              ),
            },
            {
              id: "status",
              title: "Status",
              children: <p className="text-body-medium text-on-surface-variant">More filters here.</p>,
            },
            {
              id: "owner",
              title: "Owner",
              children: <p className="text-body-medium text-on-surface-variant">More filters here.</p>,
            },
          ],
        }}
        pagination={{ total: rows.length, page, onPageChange: setPage, pageSize, onPageSizeChange: setPageSize }}
      />
    </div>
  )
}

function SimpleExample() {
  const [sort, setSort] = useState<TableSort>(null)
  return (
    <Table
      variant="simple"
      label="Recent cases"
      title="Recent cases"
      description="A short description that explains what this table shows."
      columns={baseColumns(false).slice(0, 5)}
      rows={sortRows(cases.slice(0, 6), sort)}
      getRowId={(row) => row.id}
      sort={sort}
      onSortChange={setSort}
      toolbar={{
        search: { "aria-label": "Search recent cases", placeholder: "Search" },
        actions: <Button>Add</Button>,
      }}
    />
  )
}

function DensityExample({ density }: { density: TableDensity }) {
  return (
    <Table
      variant="simple"
      label={`Cases, ${density}`}
      density={density}
      columns={baseColumns(false).slice(0, 5)}
      rows={cases.slice(0, 4)}
      getRowId={(row) => row.id}
    />
  )
}

function ExpandableExample() {
  return (
    <Table
      label="Cases with details"
      columns={baseColumns(false).slice(0, 5)}
      rows={cases.slice(0, 5)}
      getRowId={(row) => row.id}
      getRowName={(row) => row.name}
      renderExpanded={(row) => (
        <Table
          variant="simple"
          label={`Devices in ${row.name}`}
          density="compact"
          columns={[
            { id: "host", header: "Device" },
            { id: "os", header: "Platform" },
            { id: "seen", header: "Last seen" },
          ]}
          rows={[
            { id: "1", host: "FIN-LAPTOP-04", os: "Windows 11", seen: "2 min ago" },
            { id: "2", host: "DC-EU-02", os: "Windows Server 2022", seen: "5 min ago" },
            { id: "3", host: "mac-design-11", os: "macOS 15", seen: "1 h ago" },
          ]}
          getRowId={(device) => device.id}
        />
      )}
      defaultExpandedIds={["case-4801"]}
    />
  )
}

const tree: Case[] = [
  {
    ...cases[0],
    children: [{ ...cases[1], children: [{ ...cases[2] }, { ...cases[3] }] }, { ...cases[4] }],
  },
  { ...cases[5], children: [{ ...cases[6] }] },
  { ...cases[7] },
]

function TreeExample() {
  return (
    <Table
      label="Case hierarchy"
      columns={baseColumns(false).slice(0, 4)}
      rows={tree}
      getRowId={(row) => row.id}
      getRowName={(row) => row.name}
      getSubRows={(row) => row.children}
      defaultExpandedIds={["case-4800", "case-4801"]}
    />
  )
}

function ReorderExample() {
  const [rows, setRows] = useState(cases.slice(0, 5))
  return (
    <Table
      variant="simple"
      label="Reorderable cases"
      columns={baseColumns(false).slice(0, 3)}
      rows={rows}
      getRowId={(row) => row.id}
      getRowName={(row) => row.name}
      onReorder={(ids) => setRows(ids.map((id) => rows.find((r) => r.id === id)!))}
    />
  )
}

export function TablePreview() {
  return (
    <div className="space-y-10">
      <Example
        title="Interactive: sorting, selection, filters, toolbar, column settings and paging"
        note="Click a header to sort. Select a whole page to be offered all results. Resize or pin a column from its header menu."
      >
        <InteractiveExample />
      </Example>
      <Example title="Simple, with a toolbar">
        <SimpleExample />
      </Example>
      <Example title="Density: compact (28px), default (32px), comfortable (40px)">
        <div className="space-y-4">
          <DensityExample density="compact" />
          <DensityExample density="default" />
          <DensityExample density="comfortable" />
        </div>
      </Example>
      <Example title="Expandable rows with a detail table">
        <ExpandableExample />
      </Example>
      <Example title="Hierarchy: rows under rows">
        <TreeExample />
      </Example>
      <Example title="Drag to reorder (or Alt with the up or down arrow on a handle)">
        <ReorderExample />
      </Example>
      <Example title="Loading">
        <Table
          variant="simple"
          label="Loading cases"
          loading
          columns={baseColumns(false).slice(0, 5)}
          rows={[]}
          getRowId={(r) => r.id}
        />
      </Example>
      <Example title="Empty, and empty because of filters">
        <div className="space-y-4">
          <Table
            variant="simple"
            label="Empty cases"
            columns={baseColumns(false).slice(0, 5)}
            rows={[]}
            getRowId={(r) => r.id}
          />
          <Table
            variant="simple"
            label="Filtered cases"
            filtered
            emptyAction={<Button>Clear filters</Button>}
            columns={baseColumns(false).slice(0, 5)}
            rows={[]}
            getRowId={(r) => r.id}
          />
        </div>
      </Example>
    </div>
  )
}
