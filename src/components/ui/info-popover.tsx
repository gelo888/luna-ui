import { Info } from "lucide-react"

import { Popover, type PopoverInfo } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/**
 * Figma's info icon after a control's label: a bare icon that opens a Popover (the 18px icon of Checkbox, Radio and
 * Switch, the 14px one of Input). Not exported from luna-ui.
 */
function InfoPopover({ size, className, ...info }: PopoverInfo & { size: 14 | 18 }) {
  return (
    <Popover
      {...info}
      trigger={
        <button
          type="button"
          data-slot="info-trigger"
          className={cn(
            "relative flex shrink-0 cursor-pointer items-center justify-center rounded-full text-on-surface-variant",
            // A 4px larger hit area around the small icon, as Button's icon variant has.
            "before:absolute before:-inset-1 before:content-['']",
            "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary",
            // The Input's label notch is pointer-events-none; the icon is the one thing in it that takes clicks.
            "pointer-events-auto",
            size === 18 ? "size-[18px]" : "size-3.5",
          )}
        >
          <Info aria-hidden className="size-full" />
        </button>
      }
      className={className}
    />
  )
}

export { InfoPopover }
