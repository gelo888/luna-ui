"use client"

import { EllipsisVertical } from "lucide-react"
import * as React from "react"

import { Chip, Dot, SeverityShape, statusDot } from "@/components/ui/chip"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu"
import type { TableColumn, TableLabels, TableRowAction } from "@/components/ui/table-types"
import { cn } from "@/lib/utils"

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary"

/** Figma's L2-Tag, which is not built as a component yet: a 20px outlined label. */
function TableTag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex h-5 shrink-0 items-center rounded-xs border border-outline-variant bg-surface-container-lowest px-xsmall text-label-large text-on-surface">
      {children}
    </span>
  )
}

/** A 24px icon button, as in Figma's Actions cell: 16px glyph, 8px corner. */
const actionButtonClass = cn(
  "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm bg-transparent text-primary",
  "hover:bg-surface-overlay-neutral-10 active:bg-surface-overlay-neutral-20",
  "[&_svg]:size-4",
  focusRing,
)

function ActionsCell({
  actions,
  slots,
  rowName,
  labels,
}: {
  actions: TableRowAction[]
  /** The most icon buttons any row has, so every row keeps its actions in the same place. */
  slots: number
  rowName?: string
  labels: TableLabels
}) {
  const named = (label: string) => (rowName ? `${label}: ${rowName}` : label)
  const visible = actions.slice(0, 4)
  const overflow = actions.slice(4)
  const blank = Math.max(0, slots - visible.length - (overflow.length ? 1 : 0))
  return (
    <div className="flex w-full items-center justify-end gap-xsmall">
      {Array.from({ length: blank }, (_, i) => (
        <span key={i} aria-hidden className="size-6 shrink-0" />
      ))}
      {visible.map((action) => (
        <button
          key={action.label}
          type="button"
          aria-label={named(action.label)}
          title={action.label}
          onClick={action.onClick}
          className={actionButtonClass}
        >
          {action.icon}
        </button>
      ))}
      {overflow.length > 0 && (
        <Menu>
          <MenuTrigger
            render={
              <button
                type="button"
                aria-label={named(labels.more)}
                aria-haspopup="menu"
                title={labels.more}
                className={actionButtonClass}
              />
            }
          >
            <EllipsisVertical />
          </MenuTrigger>
          <MenuContent align="end">
            {overflow.map((action) => (
              <MenuItem key={action.label} icon={action.icon} onClick={action.onClick}>
                {action.label}
              </MenuItem>
            ))}
          </MenuContent>
        </Menu>
      )}
    </div>
  )
}

/** How many icon buttons an Actions cell needs: up to four, and a fifth for the three-dot menu. */
function actionSlots(counts: number[]): number {
  const most = Math.max(0, ...counts)
  return most > 4 ? 5 : most
}

/** The width of an Actions cell for that many buttons: 8px padding either side and 8px gaps. */
function actionsWidth(slots: number): number {
  return slots === 0 ? 40 : slots * 24 + (slots - 1) * 8 + 16
}

/** The content of one body cell, from the column's type. */
function renderCell<Row>({
  column,
  row,
  rowName,
  actionSlotCount,
  labels,
}: {
  column: TableColumn<Row>
  row: Row
  rowName?: string
  actionSlotCount: number
  labels: TableLabels
}): React.ReactNode {
  switch (column.type) {
    case "custom":
      return column.cell(row)
    case "actions":
      return <ActionsCell actions={column.actions(row)} slots={actionSlotCount} rowName={rowName} labels={labels} />
    case "status": {
      const status = column.value(row)
      return status ? (
        <span className="flex min-w-0 items-center gap-xxsmall">
          <span aria-hidden className="flex size-4 shrink-0 items-center justify-center">
            <Dot className={statusDot[status.tone]} />
          </span>
          <span className="truncate text-body-medium text-on-surface">{status.label}</span>
        </span>
      ) : null
    }
    case "priority": {
      const priority = column.value(row)
      return priority ? (
        <span className="flex min-w-0 items-center gap-xxsmall">
          <SeverityShape tone={priority.tone} />
          <span className="truncate text-body-medium text-on-surface">{priority.label}</span>
        </span>
      ) : null
    }
    case "risk-score": {
      const risk = column.value(row)
      return risk ? (
        <Chip variant="score" tone={risk.tone}>
          {risk.score}
        </Chip>
      ) : null
    }
    case "tags": {
      const tags = column.value(row) ?? []
      const max = column.maxTags ?? 2
      const shown = tags.slice(0, max)
      const rest = tags.slice(max)
      return (
        <>
          {shown.map((tag) => (
            <TableTag key={tag}>{tag}</TableTag>
          ))}
          {rest.length > 0 && (
            <span
              role="img"
              aria-label={labels.moreTags(rest.length, rest.join(", "))}
              title={rest.join(", ")}
              className="inline-flex h-5 shrink-0 items-center rounded-xs border border-outline-variant bg-surface-container-lowest px-xxsmall text-label-large text-on-surface"
            >
              +{rest.length}
            </span>
          )}
        </>
      )
    }
    case "link": {
      const text = column.value ? column.value(row) : readField(row, column.id)
      if (text === null || text === undefined || text === "") return null
      const className = cn("truncate rounded-xs text-body-medium text-text-link hover:underline", focusRing)
      if (column.href) {
        return (
          <a href={column.href(row)} className={className}>
            {String(text)}
          </a>
        )
      }
      return column.onNavigate ? (
        <button
          type="button"
          onClick={() => column.onNavigate?.(row)}
          className={cn(className, "cursor-pointer text-left")}
        >
          {String(text)}
        </button>
      ) : (
        <span className="truncate text-body-medium text-text-link">{String(text)}</span>
      )
    }
    default: {
      const text = column.value ? column.value(row) : readField(row, column.id)
      // An empty cell reads the same in every column. Zero is data and shows.
      if (text === null || text === undefined || text === "") return null
      return <span className="truncate text-body-medium text-on-surface">{String(text)}</span>
    }
  }
}

function readField(row: unknown, id: string): unknown {
  return (row as Record<string, unknown>)[id]
}

export { actionSlots, actionsWidth, renderCell }
