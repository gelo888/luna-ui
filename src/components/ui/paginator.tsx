"use client"

import { Select as SelectPrimitive } from "@base-ui/react/select"
import { ChevronDown, ChevronFirst, ChevronLast, ChevronLeft, ChevronRight } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

import {
  MenuRowContent,
  MenuTick,
  menuIndicatorClass,
  menuLabelClass,
  menuPanelClass,
  menuRowClass,
} from "./menu-parts"

type PaginatorLabels = {
  /** The name of the whole bar. */
  navigation: string
  /** Beside the page-size chip. It is also the chip's name, so keep the colon or not as the language needs. */
  itemsPerPage: string
  first: string
  previous: string
  next: string
  last: string
  /** The range text, for example `1–250 of 630`. */
  range: (from: number, to: number, total: number) => string
}

const defaultLabels: PaginatorLabels = {
  navigation: "Pagination",
  itemsPerPage: "Items per page:",
  first: "First page",
  previous: "Previous page",
  next: "Next page",
  last: "Last page",
  range: (from, to, total) => `${from}–${to} of ${total}`,
}

type PaginatorProps = {
  /** `default` has the page-size chip on the left, for a table footer. `basic` has only the pager, for a modal or panel. */
  variant?: "default" | "basic"
  /** How many items there are in all. */
  total: number
  /** The current page, starting at 1. Leave it out to let the paginator keep it. */
  page?: number
  defaultPage?: number
  onPageChange?: (page: number) => void
  /** Items on a page. Luna's docs: 250 when the paginator owns the page, 150 in a panel, modal, flyout, card or widget. Defaults to 250. */
  pageSize?: number
  defaultPageSize?: number
  /** Called when a size is chosen. The paginator also goes back to page 1, through `onPageChange`. */
  onPageSizeChange?: (pageSize: number) => void
  /** The sizes in the chip. Defaults to 50, 100, 250 and 500. A Pick list uses 50, 100, 150 and 250. */
  pageSizeOptions?: number[]
  /** Text for the bar, so it can be translated. Give only what you change. */
  labels?: Partial<PaginatorLabels>
  className?: string
}

type Direction = "first" | "previous" | "next" | "last"

const navButtonClass = cn(
  "flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-on-surface",
  // Figma designs only Default and Disabled; Hover and Pressed are luna-ui's own.
  "enabled:hover:bg-surface-state-hover enabled:active:bg-surface-state-selected",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary",
  "disabled:cursor-not-allowed disabled:text-on-surface-variant disabled:opacity-45",
  "[&_svg]:size-4",
)

/** The bar at the bottom of a table or list: how many items to show, where you are, and the way to move through them. */
function Paginator({
  variant = "default",
  total,
  page: pageProp,
  defaultPage = 1,
  onPageChange,
  pageSize: pageSizeProp,
  defaultPageSize = 250,
  onPageSizeChange,
  pageSizeOptions = [50, 100, 250, 500],
  labels: labelsProp,
  className,
}: PaginatorProps) {
  const labels = { ...defaultLabels, ...labelsProp }
  const basic = variant === "basic"

  const pageControlled = pageProp !== undefined
  const [pageInner, setPageInner] = React.useState(defaultPage)
  const pageRaw = pageControlled ? pageProp : pageInner
  const sizeControlled = pageSizeProp !== undefined
  const [sizeInner, setSizeInner] = React.useState(defaultPageSize)
  const size = sizeControlled ? pageSizeProp : sizeInner

  const pageCount = Math.max(1, Math.ceil(total / size))
  // A page past the end (the total shrank) is shown as the last one.
  const page = Math.min(Math.max(1, pageRaw), pageCount)
  const from = total === 0 ? 0 : (page - 1) * size + 1
  const to = Math.min(page * size, total)

  if (process.env.NODE_ENV !== "production" && !basic && !pageSizeOptions.includes(size)) {
    console.error(`Paginator: pageSize ${size} is not one of pageSizeOptions, so the chip cannot show it as chosen.`)
  }

  const setPage = (next: number) => {
    if (!pageControlled) setPageInner(next)
    onPageChange?.(next)
  }
  const changeSize = (next: number) => {
    if (next === size) return
    if (!sizeControlled) setSizeInner(next)
    onPageSizeChange?.(next)
    // A different size makes the old page number mean something else, so start again.
    if (pageRaw !== 1) setPage(1)
  }

  // A native disabled button cannot keep focus. When the button that was pressed reaches the end of the range
  // and turns off, focus moves to the button for the opposite direction instead of falling to the page.
  const buttons = React.useRef<Partial<Record<Direction, HTMLButtonElement | null>>>({})
  const refocus = React.useRef<{ from: Direction; target: number } | null>(null)
  React.useEffect(() => {
    const pending = refocus.current
    if (!pending || pending.target !== page) return
    refocus.current = null
    if (!buttons.current[pending.from]?.disabled) return
    buttons.current[pending.from === "first" || pending.from === "previous" ? "next" : "previous"]?.focus()
  }, [page])

  const go = (from: Direction, target: number) => {
    if (target === page) return
    refocus.current = { from, target }
    setPage(target)
  }

  const atStart = page <= 1
  const atEnd = page >= pageCount
  const nav: { direction: Direction; label: string; icon: React.ReactNode; disabled: boolean; target: number }[] = [
    { direction: "first", label: labels.first, icon: <ChevronFirst aria-hidden />, disabled: atStart, target: 1 },
    {
      direction: "previous",
      label: labels.previous,
      icon: <ChevronLeft aria-hidden />,
      disabled: atStart,
      target: page - 1,
    },
    { direction: "next", label: labels.next, icon: <ChevronRight aria-hidden />, disabled: atEnd, target: page + 1 },
    { direction: "last", label: labels.last, icon: <ChevronLast aria-hidden />, disabled: atEnd, target: pageCount },
  ]
  const button = ({ direction, label, icon, disabled, target }: (typeof nav)[number]) => (
    <button
      key={direction}
      ref={(node) => {
        buttons.current[direction] = node
      }}
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={() => go(direction, target)}
      className={navButtonClass}
    >
      {icon}
    </button>
  )

  const sizeLabelId = React.useId()

  return (
    <nav
      aria-label={labels.navigation}
      data-slot="paginator"
      data-variant={variant}
      className={cn(
        "flex h-12 w-full items-center gap-xsmall border-t border-border-outline-variant bg-surface-chrome px-medium text-body-medium text-on-surface-variant",
        className,
      )}
    >
      {!basic && (
        <div className="flex items-center gap-xsmall">
          <span id={sizeLabelId}>{labels.itemsPerPage}</span>
          <SelectPrimitive.Root
            items={pageSizeOptions.map((value) => ({ value, label: String(value) }))}
            value={size}
            onValueChange={(next) => next !== null && changeSize(next)}
          >
            <SelectPrimitive.Trigger
              data-slot="paginator-page-size"
              aria-labelledby={sizeLabelId}
              className={cn(
                "flex h-7 cursor-pointer items-center gap-xxsmall rounded-xs border border-border-outline-variant px-xsmall text-on-surface",
                "hover:bg-surface-state-hover data-popup-open:bg-surface-state-hover",
                "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary",
              )}
            >
              <SelectPrimitive.Value>{() => size}</SelectPrimitive.Value>
              <SelectPrimitive.Icon aria-hidden className="flex size-4 shrink-0">
                <ChevronDown className="size-full" />
              </SelectPrimitive.Icon>
            </SelectPrimitive.Trigger>
            <SelectPrimitive.Portal>
              {/* The bar sits at the bottom of a screen, so the menu opens upward and flips if there is no room. */}
              <SelectPrimitive.Positioner
                alignItemWithTrigger={false}
                side="top"
                align="start"
                sideOffset={4}
                className="z-50"
              >
                <SelectPrimitive.Popup data-slot="paginator-page-size-menu" className={cn(menuPanelClass, "min-w-24")}>
                  <SelectPrimitive.List>
                    {pageSizeOptions.map((value) => (
                      <SelectPrimitive.Item key={value} value={value} label={String(value)} className={menuRowClass}>
                        <MenuRowContent
                          label={
                            <SelectPrimitive.ItemText className={menuLabelClass}>{value}</SelectPrimitive.ItemText>
                          }
                        />
                        <SelectPrimitive.ItemIndicator className={menuIndicatorClass}>
                          <MenuTick />
                        </SelectPrimitive.ItemIndicator>
                      </SelectPrimitive.Item>
                    ))}
                  </SelectPrimitive.List>
                </SelectPrimitive.Popup>
              </SelectPrimitive.Positioner>
            </SelectPrimitive.Portal>
          </SelectPrimitive.Root>
        </div>
      )}

      <div className="ml-auto flex items-center gap-medium">
        {nav.slice(0, 2).map(button)}
        <span aria-live="polite" data-slot="paginator-range">
          {labels.range(from, to, total)}
        </span>
        {nav.slice(2).map(button)}
      </div>
    </nav>
  )
}

export { Paginator }
export type { PaginatorLabels, PaginatorProps }
