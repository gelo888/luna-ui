import { GripVertical } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

type CardContentProps =
  | {
      variant?: "card"
      /** Makes the whole card one target, like a button. Do not put other buttons or links inside it. */
      interactive?: false
      selected?: never
      /** One or two bodies. They are stacked with a 24px gap. */
      children?: React.ReactNode
      /** A bar at the bottom for actions, right-aligned. */
      footer?: React.ReactNode
      /** A rule between two bodies. */
      divider?: boolean
    }
  | {
      variant?: "card"
      interactive: true
      /** Whether the card is selected. Shown as a 2px primary border, and exposed as `aria-pressed`. */
      selected?: boolean
      children?: React.ReactNode
      footer?: React.ReactNode
      divider?: boolean
    }
  | {
      /** A compact row with only a header. It is always interactive. */
      variant: "list-card"
      interactive?: true
      selected?: boolean
      children?: never
      footer?: never
      divider?: never
    }

type CardProps = Omit<React.ComponentProps<"div">, "title" | "children" | "role"> &
  CardContentProps & {
    /** Always shown: Luna requires a title. It is one line and truncates. */
    title: React.ReactNode
    /** Colors the title as a link. Pass the anchor yourself, as `title={<a href="...">Name</a>}`. */
    titleLink?: boolean
    /** Text under the title, clamped to three lines. */
    description?: React.ReactNode
    /** A 48px image or glyph beside the description. */
    media?: React.ReactNode
    /** An icon or logo before the title. */
    leading?: React.ReactNode
    /** A Badge after the title, such as a count. */
    badge?: React.ReactNode
    /** Content at the end of the title row: a status, score, toggle, button or avatar. */
    trailing?: React.ReactNode
    /** A row of tags under the description. */
    tags?: React.ReactNode
    /** Shows a drag handle before the title. To make the card draggable, put it in a `CardList` and give it an `id`. */
    moveIcon?: boolean
    /** Replaces the title and body with skeleton bars. The card keeps its border and width. */
    loading?: boolean
  }

/** A bordered surface that groups the information and actions for one thing. */
function Card({
  variant = "card",
  title,
  titleLink,
  description,
  media,
  leading,
  badge,
  trailing,
  tags,
  moveIcon,
  children,
  footer,
  divider,
  interactive,
  selected,
  loading,
  className,
  onKeyDown,
  ...props
}: CardProps) {
  const isList = variant === "list-card"
  const isInteractive = isList || Boolean(interactive)
  const bodies = React.Children.toArray(children)
  const hasContent = !isList && (bodies.length > 0 || Boolean(footer))

  return (
    <div
      data-slot="card"
      data-variant={variant}
      data-selected={isInteractive && selected ? "" : undefined}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      aria-pressed={isInteractive ? Boolean(selected) : undefined}
      aria-busy={loading || undefined}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (isInteractive && !event.defaultPrevented && event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault()
          event.currentTarget.click()
        }
      }}
      className={cn(
        "flex w-full max-w-120 flex-col rounded-sm border border-outline-variant bg-surface-container-lowest text-on-surface",
        isInteractive && [
          "cursor-pointer hover:bg-surface-container-high-hover",
          // Figma has no Focus variant, so this is Button's ring.
          "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary",
          // Selected: the 1px border plus a 1px inset shadow makes Figma's 2px inside ring without shifting content.
          "aria-pressed:border-primary aria-pressed:shadow-[inset_0_0_0_1px_var(--color-primary)]",
        ],
        // CardList sets this while the card is being dragged. Set it yourself to drag with your own library.
        "data-dragging:bg-surface-container-high",
        className,
      )}
      {...props}
    >
      {loading ? (
        <>
          <div className="p-medium">
            <Skeleton className="h-8 w-36" />
          </div>
          {!isList && (
            <div className="flex flex-col gap-large p-medium">
              <Skeleton className="w-full" />
              <Skeleton className="w-2/3" />
              <Skeleton className="w-1/3" />
            </div>
          )}
          <span className="sr-only">Loading</span>
        </>
      ) : (
        <>
          <div
            data-slot="card-header"
            className={cn("flex flex-col gap-xsmall p-medium", hasContent && "border-b border-outline-variant")}
          >
            <div className="flex items-center gap-xsmall">
              {moveIcon && <GripVertical aria-hidden className="size-5 shrink-0 text-on-surface" />}
              {leading && (
                <span className="flex size-5 shrink-0 items-center justify-center text-on-surface [&_svg:not([class*='size-'])]:size-[18px]">
                  {leading}
                </span>
              )}
              <div className="flex min-w-0 flex-1 items-center gap-xsmall">
                <span
                  data-slot="card-title"
                  className={cn("block truncate text-title-small font-semibold", titleLink ? "text-text-link" : "text-on-surface")}
                >
                  {title}
                </span>
                {badge}
              </div>
              {trailing && <div className="flex shrink-0 items-center gap-xxsmall">{trailing}</div>}
            </div>
            {(description || media) && (
              <div className="flex items-center gap-small">
                {media && (
                  <span className="flex size-12 shrink-0 items-center justify-center text-on-surface-variant">{media}</span>
                )}
                {description && <p className="line-clamp-3 min-w-0 flex-1 text-body-medium text-on-surface-variant">{description}</p>}
              </div>
            )}
            {tags && <div className="flex flex-wrap gap-xxsmall">{tags}</div>}
          </div>

          {bodies.length > 0 && (
            <div data-slot="card-content" className="flex flex-col gap-large p-medium">
              {bodies.map((body, index) => (
                <React.Fragment key={index}>
                  {divider && index > 0 && <hr className="h-px border-0 bg-outline-variant" />}
                  {body}
                </React.Fragment>
              ))}
            </div>
          )}

          {footer && (
            <div data-slot="card-footer" className="flex items-center justify-end gap-xsmall p-medium">
              {footer}
            </div>
          )}
        </>
      )}
    </div>
  )
}

/** Figma's _Skeleton (shared with Table, not exported from luna-ui): a 10% overlay fill with a lighter-to-darker highlight sweeping across it. */
function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "block h-4 rounded-xs bg-surface-overlay-neutral-10",
        "bg-[linear-gradient(90deg,transparent,var(--color-surface-overlay-neutral-10),transparent)] bg-size-[200%_100%] animate-shimmer motion-reduce:animate-none",
        className,
      )}
    />
  )
}

export { Card, Skeleton }
export type { CardProps }
