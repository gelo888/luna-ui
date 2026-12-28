"use client"

import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible"
import { ChevronDown } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

import { Button } from "./button"

/** A Container inside another one is nested: smaller title, same padding. */
const NestedContext = React.createContext(false)

type ContainerProps = Omit<React.ComponentProps<"div">, "title" | "role"> & {
  /** `filled` is lifted off the page with a shadow; `surface` is flat and has the page's own color. */
  variant?: "filled" | "surface"
  /** The heading of the group. Leave it out for no title. */
  title?: React.ReactNode
  /**
   * Draws Figma's 1px border. Off for `filled` (its shadow separates it, as Figma's docs say) and on for
   * `surface` (which would otherwise be invisible).
   */
  bordered?: boolean
  /** Adds a button at the top right that hides the content. Only for a full-width container that is not in a row of containers. */
  collapsible?: boolean
  /** Starts collapsed. Containers start expanded. */
  defaultCollapsed?: boolean
  /** Controlled: whether the content is hidden. */
  collapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
}

/** The base surface for grouping related content. */
function Container({
  variant = "filled",
  title,
  bordered = variant === "surface",
  collapsible = false,
  defaultCollapsed = false,
  collapsed,
  onCollapsedChange,
  className,
  children,
  ...props
}: ContainerProps) {
  const nested = React.useContext(NestedContext)
  const titleId = React.useId()
  const hasHeader = Boolean(title) || collapsible

  return (
    // Switching `collapsible` swaps a fixed panel for a real one, so start fresh when it changes.
    <CollapsiblePrimitive.Root
      key={String(collapsible)}
      data-slot="container"
      data-variant={variant}
      data-nested={nested ? "" : undefined}
      data-bordered={bordered ? "" : undefined}
      role={title ? "group" : undefined}
      aria-labelledby={title ? titleId : undefined}
      open={collapsible ? (collapsed === undefined ? undefined : !collapsed) : true}
      defaultOpen={collapsible ? !defaultCollapsed : undefined}
      onOpenChange={collapsible ? (open) => onCollapsedChange?.(!open) : undefined}
      className={cn(
        // The border is always 1px, and transparent when off, so turning it on does not move the content.
        "flex w-full flex-col gap-medium rounded-[6px] border border-transparent p-medium",
        variant === "filled"
          ? "bg-surface-container-lowest shadow-[var(--effect-elevation-level-1-offset-x)_var(--effect-elevation-level-1-offset-y)_var(--effect-elevation-level-1-blur)_var(--effect-elevation-level-1-spread)_var(--color-effect-drop-shadow)]"
          : "bg-surface",
        bordered && "border-outline-variant",
        className,
      )}
      {...props}
    >
      {hasHeader && (
        <div data-slot="container-header" className="flex items-center gap-xsmall">
          {title && (
            <div
              id={titleId}
              data-slot="container-title"
              className={cn(
                "min-w-0 flex-1 font-semibold text-on-surface",
                nested ? "text-title-small" : "text-title-medium",
              )}
            >
              {title}
            </div>
          )}
          {collapsible && (
            <CollapsiblePrimitive.Trigger
              render={
                <Button
                  variant="icon"
                  // Named by the title, so a screen reader hears "Network, button, expanded".
                  aria-label={title ? undefined : "Toggle section"}
                  aria-labelledby={title ? titleId : undefined}
                  // Figma's toggle is a 16px-radius circle, not the icon button's 8px.
                  className="group/toggle ml-auto shrink-0 rounded-lg"
                />
              }
            >
              <ChevronDown aria-hidden className="transition-transform group-data-panel-open/toggle:rotate-180 motion-reduce:transition-none" />
            </CollapsiblePrimitive.Trigger>
          )}
        </div>
      )}
      <NestedContext.Provider value>
        {/* Kept in the DOM while collapsed, so what people typed in it is not lost. */}
        {React.Children.count(children) > 0 && (
          <CollapsiblePrimitive.Panel data-slot="container-content" keepMounted className="flex flex-col gap-large">
            {children}
          </CollapsiblePrimitive.Panel>
        )}
      </NestedContext.Provider>
    </CollapsiblePrimitive.Root>
  )
}

export { Container }
export type { ContainerProps }
