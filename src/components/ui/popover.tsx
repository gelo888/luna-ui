import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { Info } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Tooltip } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

/** One heading with its text, for a panel that holds several. */
type PopoverSection = {
  title: React.ReactNode
  children: React.ReactNode
}

/** Figma's Content property. Tags is only chips as `children`. */
type PopoverContent =
  | {
      /** A heading above the text, set in semi bold. */
      title?: React.ReactNode
      /** The text, or other components such as a row of chips. */
      children?: React.ReactNode
      sections?: never
    }
  | {
      /** Several headings, each with its text (Figma's "With multi"). */
      sections: PopoverSection[]
      title?: never
      children?: never
    }

type PopoverSide = "top" | "bottom" | "left" | "right"

type PopoverBaseProps = Pick<PopoverPrimitive.Root.Props, "open" | "defaultOpen" | "onOpenChange"> & {
  /** What the panel is about, for example "About severity". It names the trigger and, with no `title`, the panel. */
  label: string
  /** Replaces the info icon on the default trigger, for example a help icon. */
  icon?: React.ReactNode
  /**
   * Replaces the default trigger. It must be one focusable element that accepts a ref and props, such as a button;
   * Popover gives it `aria-label`, `aria-expanded` and `aria-haspopup`.
   */
  trigger?: React.ReactElement
  /** The hover label on the trigger. `false` turns it off. Defaults to "More info". */
  tooltip?: string | false
  /** Which side of the trigger the panel opens on. It flips or slides to stay on screen. */
  side?: PopoverSide
  /** Applied to the panel, so it can set a width (it is 280px by default). */
  className?: string
}

type PopoverProps = PopoverBaseProps & PopoverContent

/** What the `info` prop of Input, Checkbox, Radio and Switch takes: a popover without its trigger options. */
type PopoverInfo = Pick<PopoverBaseProps, "label" | "side" | "className"> & PopoverContent

const titleClass = "text-title-small font-semibold text-on-surface"
const bodyClass = "text-body-medium text-on-surface-variant"

/**
 * A small panel that opens next to a trigger when it is clicked, for text that is too long or too structured for a
 * Tooltip. It stays open until it is closed with an outside click, Esc or the trigger. Never put information people
 * must see in one, and do not open one on hover.
 */
function Popover({
  label,
  title,
  children,
  sections,
  icon,
  trigger,
  tooltip = "More info",
  side = "top",
  open,
  defaultOpen,
  onOpenChange,
  className,
}: PopoverProps) {
  // The hover label is for a closed panel: it would sit on top of the one that is open.
  const [openState, setOpenState] = React.useState(defaultOpen ?? false)
  const isOpen = open ?? openState

  const triggerElement = trigger ?? (
    <Button variant="icon" size="small">
      {icon ?? <Info />}
    </Button>
  )
  const popoverTrigger = <PopoverPrimitive.Trigger aria-label={label} render={triggerElement} />

  return (
    <PopoverPrimitive.Root
      open={isOpen}
      onOpenChange={(next, details) => {
        setOpenState(next)
        onOpenChange?.(next, details)
      }}
    >
      {tooltip === false ? (
        popoverTrigger
      ) : (
        <Tooltip content={tooltip} side={side} disabled={isOpen}>
          {popoverTrigger}
        </Tooltip>
      )}
      <PopoverPrimitive.Portal>
        {/* Above the trigger, centred, 4px away, as the Tooltip is. */}
        <PopoverPrimitive.Positioner side={side} sideOffset={4} className="z-50">
          <PopoverPrimitive.Popup
            data-slot="popover"
            // A panel with one heading is named by it; the others by the trigger's label.
            aria-label={title ? undefined : label}
            className={cn(
              "w-70 max-w-[calc(100vw-2rem)] rounded-xs border border-outline-variant bg-surface-container-lowest p-medium outline-none",
              // Figma's drop shadow (0 2px 8px at 10%), which has no token.
              "shadow-[0_2px_8px_rgb(0_0_0/0.1)]",
              // Figma has no motion spec. The docs only ask that any fade respects reduced motion.
              "transition-opacity duration-100 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none",
              className,
            )}
          >
            {sections ? (
              <div className="flex flex-col gap-small">
                {sections.map((section, i) => (
                  <div key={i} className="flex flex-col gap-xxxsmall">
                    <div className={titleClass}>{section.title}</div>
                    <div className={bodyClass}>{section.children}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={cn("flex flex-col", title ? "gap-xxsmall" : "gap-xsmall")}>
                {title && <PopoverPrimitive.Title className={titleClass}>{title}</PopoverPrimitive.Title>}
                {children && (
                  <PopoverPrimitive.Description render={<div />} className={bodyClass}>
                    {children}
                  </PopoverPrimitive.Description>
                )}
              </div>
            )}
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

export { Popover }
export type { PopoverProps, PopoverInfo, PopoverSection }
