import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import * as React from "react"

import { cn } from "@/lib/utils"

type TooltipProps = Pick<TooltipPrimitive.Root.Props, "open" | "defaultOpen" | "onOpenChange" | "disabled"> & {
  /** One short phrase. Never essential information, links or anything to click: use a Popover for those. */
  content: React.ReactNode
  /** The element the tooltip describes. It must be focusable, and a single element that accepts a ref and props. */
  children: React.ReactElement
  /** Which side of the trigger it appears on. It flips or slides to stay on screen. */
  side?: "top" | "bottom" | "left" | "right"
}

/**
 * A small dark label for an element, shown on hover after 300ms and at once on keyboard focus.
 * It stays open while the pointer is on it, and Esc closes it. It is never shown on touch screens.
 */
function Tooltip({ content, children, side = "top", disabled, ...props }: TooltipProps) {
  const id = React.useId()
  const childProps = children.props as { "aria-describedby"?: string }

  return (
    <TooltipPrimitive.Root disabled={disabled} {...props}>
      {/* Base UI sets neither of these, but Figma's docs ask for both. The id is simply ignored while the tooltip is closed. */}
      <TooltipPrimitive.Trigger
        render={children}
        delay={300}
        closeDelay={100}
        aria-describedby={[childProps["aria-describedby"], id].filter(Boolean).join(" ")}
      />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner side={side} sideOffset={4} className="z-50">
          <TooltipPrimitive.Popup
            id={id}
            role="tooltip"
            data-slot="tooltip"
            className={cn(
              "max-w-80 rounded-xs bg-surface-emphasis px-xsmall py-xxsmall text-label-large text-on-surface-emphasis",
              // Figma has no motion spec. The docs only ask that any fade respects reduced motion.
              "transition-opacity duration-100 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none",
            )}
          >
            {content}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}

export { Tooltip }
export type { TooltipProps }
