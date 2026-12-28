"use client"

import { X } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

type CategoryTone = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12
type StatusTone = "info" | "warning" | "error" | "success" | "neutral"
type SeverityTone = "critical" | "high" | "medium" | "low" | "info"
type ScoreTone = "critical" | "high" | "medium" | "low" | "minimal"

// Class names are written out in full so Tailwind can find them.
const categoryDot: Record<CategoryTone, string> = {
  1: "bg-category-1-on-container",
  2: "bg-category-2-on-container",
  3: "bg-category-3-on-container",
  4: "bg-category-4-on-container",
  5: "bg-category-5-on-container",
  6: "bg-category-6-on-container",
  7: "bg-category-7-on-container",
  8: "bg-category-8-on-container",
  9: "bg-category-9-on-container",
  10: "bg-category-10-on-container",
  11: "bg-category-11-on-container",
  12: "bg-category-12-on-container",
}

const statusDot: Record<StatusTone, string> = {
  info: "bg-feedback-info-dot",
  warning: "bg-feedback-caution-dot",
  error: "bg-feedback-negative-dot",
  success: "bg-feedback-positive-dot",
  neutral: "bg-feedback-neutral-dot",
}

const severityFill: Record<SeverityTone, string> = {
  critical: "fill-alerts-severity-critical",
  high: "fill-alerts-severity-high",
  medium: "fill-alerts-severity-medium",
  low: "fill-alerts-severity-low",
  info: "fill-alerts-severity-info",
}

// Figma draws the level as a regular polygon in a 12px box: more sides, more severe. Info is a circle.
const severitySides: Record<Exclude<SeverityTone, "info">, number> = { critical: 6, high: 5, medium: 4, low: 3 }

/** The corners of a regular polygon with the first one at the top, stretched to fill a 12 by 12 box as Figma does. */
function polygonPoints(sides: number) {
  const corners = Array.from({ length: sides }, (_, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / sides
    return [Math.cos(angle), Math.sin(angle)] as const
  })
  const xs = corners.map(([x]) => x)
  const ys = corners.map(([, y]) => y)
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  return corners
    .map(
      ([x, y]) => `${(((x - minX) / (maxX - minX)) * 12).toFixed(2)},${(((y - minY) / (maxY - minY)) * 12).toFixed(2)}`,
    )
    .join(" ")
}

const severityPoints = Object.fromEntries(
  Object.entries(severitySides).map(([tone, sides]) => [tone, polygonPoints(sides)]),
) as Record<Exclude<SeverityTone, "info">, string>

const scoreColors: Record<ScoreTone, string> = {
  critical: "border-severity-critical-stroke bg-severity-critical-container text-severity-critical-accent",
  high: "border-severity-high-stroke bg-severity-high-container text-severity-high-accent",
  medium: "border-severity-medium-stroke bg-severity-medium-container text-severity-medium-accent",
  low: "border-severity-low-stroke bg-severity-low-container text-severity-low-accent",
  minimal: "border-severity-info-stroke bg-severity-info-container text-severity-info-accent",
}

// Luna's focus ring: 2px, `color/primary` (`color/error` for an error), 2px outside the chip. A chip with a
// toggle and a dismiss button is one box, so the ring follows whichever button has focus.
const ringClass =
  "has-focus-visible:outline-2 has-focus-visible:outline-solid has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
const errorRingClass =
  "has-focus-visible:outline-2 has-focus-visible:outline-solid has-focus-visible:outline-offset-2 has-focus-visible:outline-error"
const scoreRingClass =
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary"

// Figma's Hover is a 5% neutral overlay over the fill; Pressed is luna-ui's own, a 10% one. Both are painted as a
// second fill, so the chip's own color stays underneath.
const overlayClass =
  "not-data-disabled:hover:bg-[linear-gradient(var(--color-surface-overlay-neutral-5),var(--color-surface-overlay-neutral-5))] not-data-disabled:active:bg-[linear-gradient(var(--color-surface-overlay-neutral-10),var(--color-surface-overlay-neutral-10))]"

type ChipInteraction = {
  /**
   * Makes the chip a toggle (role checkbox). Give `selected`, `defaultSelected` or `onSelectedChange` and the body is
   * a button; leave all three out and it is a plain label. The selected look only ever shows on a toggle.
   */
  selected?: boolean
  defaultSelected?: boolean
  onSelectedChange?: (selected: boolean) => void
  /** Dims the chip and turns off its buttons. */
  disabled?: boolean
}

/** A dismiss button needs a name that says what it removes, such as "Remove filter: Priority". */
type ChipDismiss = { onDismiss?: undefined; dismissLabel?: undefined } | { onDismiss: () => void; dismissLabel: string }

type ChipShared = ChipInteraction & {
  /** The label. */
  children: React.ReactNode
  /** Shown after the label as `(2)`. */
  count?: number | string
  className?: string
}

type ChipProps =
  | (ChipShared &
      ChipDismiss & {
        /** A filter someone applied, usually in a table toolbar. This is the default. */
        variant?: "filter"
        size?: "default" | "small"
        /** Figma's Error state: the filter's value is not valid. */
        error?: boolean
        tone?: never
      })
  | (ChipShared &
      ChipDismiss & {
        /** A category, colour-coded with one of Luna's 12 category colours in the dot. */
        variant: "category"
        tone: CategoryTone
        size?: "default" | "small"
        error?: never
      })
  | (ChipShared &
      ChipDismiss & {
        /** A state, with a coloured dot. */
        variant: "status"
        tone: StatusTone
        size?: never
        error?: never
      })
  | (ChipShared &
      ChipDismiss & {
        /** A priority, with a shape that carries the level. */
        variant: "severity"
        tone: SeverityTone
        size?: never
        error?: never
      })
  | (ChipInteraction & {
      /** A score in a solid pill. Pass the number as the label. It cannot be dismissed. */
      variant: "score"
      tone: ScoreTone
      children: React.ReactNode
      count?: never
      size?: never
      error?: never
      onDismiss?: never
      dismissLabel?: never
      className?: string
    })

function Dot({ className }: { className: string }) {
  return <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", className)} />
}

function SeverityShape({ tone }: { tone: SeverityTone }) {
  return (
    <span aria-hidden className="flex size-4 shrink-0 items-center justify-center">
      <svg viewBox="0 0 12 12" className={cn("size-3", severityFill[tone])}>
        {tone === "info" ? <circle cx="6" cy="6" r="6" /> : <polygon points={severityPoints[tone]} />}
      </svg>
    </span>
  )
}

/** A small token for a value: an applied filter, a category, a status, a priority or a score. */
function Chip(props: ChipProps) {
  const {
    variant = "filter",
    tone,
    children,
    count,
    size: sizeProp,
    error,
    selected: selectedProp,
    defaultSelected,
    onSelectedChange,
    disabled,
    onDismiss,
    dismissLabel,
    className,
  } = props

  const toggle = selectedProp !== undefined || defaultSelected !== undefined || onSelectedChange !== undefined
  const controlled = selectedProp !== undefined
  const [inner, setInner] = React.useState(defaultSelected ?? false)
  const selected = toggle && (controlled ? selectedProp : inner)
  const change = () => {
    if (!controlled) setInner(!selected)
    onSelectedChange?.(!selected)
  }

  if (variant === "score") {
    const classes = cn(
      "inline-flex h-6 min-w-[42px] shrink-0 items-center justify-center rounded-xs border px-xsmall text-label-medium font-semibold whitespace-nowrap",
      scoreColors[tone as ScoreTone],
      selected && "border-on-surface shadow-[inset_0_0_0_1px_var(--color-on-surface)]",
      toggle && cn("cursor-pointer", overlayClass, scoreRingClass),
      disabled && "cursor-not-allowed opacity-60",
      className,
    )
    const common = {
      "data-slot": "chip",
      "data-variant": "score",
      "data-tone": tone,
      "data-selected": selected ? "" : undefined,
      "data-disabled": disabled ? "" : undefined,
    }
    return toggle ? (
      <button
        type="button"
        role="checkbox"
        aria-checked={selected}
        disabled={disabled}
        onClick={change}
        {...common}
        className={classes}
      >
        {children}
      </button>
    ) : (
      <span {...common} className={classes}>
        {children}
      </span>
    )
  }

  const small = sizeProp === "small" && (variant === "filter" || variant === "category")
  const dismissible = onDismiss !== undefined
  const interactive = toggle || dismissible

  const leading =
    variant === "category" ? (
      <Dot className={categoryDot[tone as CategoryTone]} />
    ) : variant === "status" ? (
      <Dot className={statusDot[tone as StatusTone]} />
    ) : variant === "severity" ? (
      <SeverityShape tone={tone as SeverityTone} />
    ) : null

  const body = (
    <>
      {leading}
      {/* One run of text, so the name reads "Priority (3)". The space is close to Figma's 4px gap. */}
      <span>
        {children}
        {count !== undefined && ` (${count})`}
      </span>
    </>
  )
  const bodyClass = cn(
    "flex h-full items-center rounded-l-[inherit]",
    small ? "gap-xxsmall pl-xsmall" : "gap-xsmall pl-small",
    dismissible ? (small ? "pr-xxsmall" : "pr-xsmall") : small ? "pr-1.5" : "pr-small",
  )

  return (
    <span
      data-slot="chip"
      data-variant={variant}
      data-size={small ? "small" : "default"}
      data-tone={tone}
      data-selected={selected ? "" : undefined}
      data-error={error ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      className={cn(
        "inline-flex shrink-0 items-center rounded-xs border bg-surface-container-lowest whitespace-nowrap text-on-surface",
        small ? "h-5 text-label-small" : "h-8 text-label-large",
        error ? "border-error" : selected ? "border-on-surface" : "border-outline-variant",
        // Figma's selected stroke is 2px inside on the default size and 1px on small, so the extra pixel is an
        // inset shadow that cannot move the label.
        selected &&
          !small &&
          (error ? "shadow-[inset_0_0_0_1px_var(--color-error)]" : "shadow-[inset_0_0_0_1px_var(--color-on-surface)]"),
        interactive && cn(overlayClass, error ? errorRingClass : ringClass),
        disabled && "cursor-not-allowed opacity-60",
        dismissible && (small ? "pr-1.5" : "pr-xsmall"),
        className,
      )}
    >
      {toggle ? (
        <button
          type="button"
          role="checkbox"
          aria-checked={selected}
          disabled={disabled}
          onClick={change}
          className={cn(bodyClass, "cursor-pointer outline-none disabled:cursor-not-allowed")}
        >
          {body}
        </button>
      ) : (
        <span className={bodyClass}>{body}</span>
      )}

      {dismissible && (
        <button
          type="button"
          aria-label={dismissLabel}
          disabled={disabled}
          onClick={onDismiss}
          // The glyph is 14px in an 18px box (12px in 16px on small); the extra inset makes a 24px target.
          className={cn(
            "relative flex shrink-0 cursor-pointer items-center justify-center rounded-full outline-none before:absolute before:-inset-1 before:content-['']",
            "not-disabled:hover:bg-surface-overlay-neutral-10 disabled:cursor-not-allowed",
            small ? "size-4" : "size-[18px]",
          )}
        >
          <X aria-hidden className={small ? "size-3" : "size-3.5"} />
        </button>
      )}
    </span>
  )
}

// Dot, SeverityShape and statusDot are shared with Table's indicators (internal, not exported from luna-ui).
export { Chip, Dot, SeverityShape, statusDot }
export type { ChipProps, CategoryTone, StatusTone, SeverityTone, ScoreTone }
