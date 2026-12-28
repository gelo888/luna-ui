import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

/*
 * The look of Luna's menu (Figma's `L2-Input-Menu` and its parts `_Menu Item`, `_Menu Section Label`,
 * `_Menu Separator` and `_Menu Empty`), shared by Select and Menu. Each of them wraps these in the
 * Base UI parts of its own. Not exported from luna-ui.
 *
 * Rows style the chosen state with `chosen:` and `group-chosen/item:`, a custom variant in
 * globals.css that matches both Select's `data-selected` and Menu's `data-checked`.
 */

/** How the panel looks: 1px outline, 6px radius (the older `radius/medium`), 8px above and below. */
const menuPanelLookClass = cn(
  "rounded-[6px] border border-border-outline-variant bg-surface-container-lowest py-xsmall outline-none",
  // Elevation level 2: not drawn in Figma's menu, added so it separates from what is under it.
  "shadow-[var(--effect-elevation-level-2-offset-x)_var(--effect-elevation-level-2-offset-y)_var(--effect-elevation-level-2-blur)_var(--effect-elevation-level-2-spread)_var(--color-effect-elevation-level-2-shadow)]",
)

/** The floating panel: the look, and a scroll when it does not fit the space the popup was given. */
const menuPanelClass = cn(menuPanelLookClass, "max-h-(--available-height) overflow-y-auto")

/** A 36px row. Hover is `surface/state/hover`; chosen and pressed are `surface/state/selected`. */
const menuRowClass = cn(
  "group/item flex min-h-9 w-full cursor-default items-center gap-xsmall px-medium text-left outline-none select-none",
  "data-highlighted:not-chosen:bg-surface-state-hover",
  "chosen:bg-surface-state-selected active:bg-surface-state-selected",
  "data-disabled:pointer-events-none data-disabled:bg-surface-container-low",
)

/** The row's label: body/medium, and label/large once chosen. Put it on the element that holds the text. */
const menuLabelClass = "truncate text-body-medium text-on-surface group-chosen/item:text-label-large"

/** The wrapper of the check mark at the end of a chosen row. */
const menuIndicatorClass = "flex shrink-0 text-on-surface group-data-disabled/item:opacity-60"

const menuSectionLabelClass = "px-medium pt-xsmall pb-xxxsmall text-label-medium font-semibold text-on-surface-variant"

const menuSeparatorClass = "my-xxsmall h-px bg-border-outline-variant"

/** The check mark at the end of a chosen row (single choice). */
function MenuTick() {
  return <Check aria-hidden className="size-[18px]" />
}

type MenuRowContentProps = {
  /** The element that holds the label text, with `menuLabelClass`. */
  label: React.ReactNode
  subtitle?: string
  count?: number
  /** A 24px leading icon. Give every row in a menu an icon, or none. */
  icon?: React.ReactNode
  /** Draws the 16px checkbox before the label (Figma's Multiple type). */
  checkbox?: boolean
}

/** What is inside a row: an optional checkbox and icon, the label with its subtitle, and an optional count. */
function MenuRowContent({ label, subtitle, count, icon, checkbox }: MenuRowContentProps) {
  return (
    <>
      {checkbox && (
        <span
          aria-hidden
          className="flex size-4 shrink-0 items-center justify-center rounded-xs border-[1.5px] border-border-subtle bg-surface-container-lowest group-data-disabled/item:opacity-60 group-chosen/item:border-primary group-chosen/item:bg-primary"
        >
          <Check className="hidden size-3 stroke-3 text-on-primary group-chosen/item:block" />
        </span>
      )}
      {icon && (
        <span
          aria-hidden
          className="flex size-6 shrink-0 items-center justify-center text-on-surface-variant [&_svg:not([class*='size-'])]:size-5"
        >
          {icon}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-xxxsmall py-xsmall group-data-disabled/item:opacity-60">
        {label}
        {subtitle && <span className="truncate text-body-medium text-on-surface-variant">{subtitle}</span>}
      </span>
      {count !== undefined && (
        <span className="shrink-0 rounded-xs bg-badge-neutral-container px-xxsmall py-xxxsmall text-label-small font-semibold text-badge-neutral-on-container group-data-disabled/item:opacity-60">
          {count}
        </span>
      )}
    </>
  )
}

/**
 * A label with the part that matches what was typed in semi bold (Figma's `Highlight` property: label/large
 * emphasized for the match, body/medium for the rest). The first match counts, anywhere in the label, ignoring case.
 */
function MenuHighlight({ text, query }: { text: string; query: string }) {
  const needle = query.trim().toLowerCase()
  const at = needle ? text.toLowerCase().indexOf(needle) : -1
  if (at < 0) return text
  return (
    <>
      {text.slice(0, at)}
      <strong className="text-label-large font-semibold">{text.slice(at, at + needle.length)}</strong>
      {text.slice(at + needle.length)}
    </>
  )
}

/** The row shown when there is nothing to list (Figma's `_Menu Empty`). */
function MenuEmptyRow({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-9 items-center justify-center px-medium text-body-medium text-on-surface-variant">
      {children}
    </div>
  )
}

export {
  MenuEmptyRow,
  MenuHighlight,
  MenuRowContent,
  MenuTick,
  menuIndicatorClass,
  menuLabelClass,
  menuPanelClass,
  menuPanelLookClass,
  menuRowClass,
  menuSectionLabelClass,
  menuSeparatorClass,
}
