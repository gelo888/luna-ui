import { Switch as SwitchPrimitive } from "@base-ui/react/switch"

import type { PopoverInfo } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

import { ControlField } from "./control-field"

type SwitchProps = Omit<SwitchPrimitive.Root.Props, "className" | "children" | "render"> & {
  /** Always shown: Luna requires a visible label. Clicking it toggles the switch. */
  label: React.ReactNode
  /** Text under the label, for extra detail about the setting. */
  description?: React.ReactNode
  /** Figma's info icon after the label: it opens a Popover with more detail. `label` names its button. */
  info?: PopoverInfo
  /** Applied to the whole field, so it can set margins or width. */
  className?: string
}

/** A 36x20 track for a setting that takes effect at once, with its label and an optional description. */
function Switch({ label, description, info, disabled, className, ...props }: SwitchProps) {
  return (
    <ControlField
      as="root"
      slot="switch"
      label={label}
      description={description}
      info={info}
      disabled={disabled}
      className={className}
      descriptionIndent="pl-11"
      control={
        <SwitchPrimitive.Root
          data-slot="switch-control"
          disabled={disabled}
          className={cn(
            "relative block h-5 w-9 shrink-0 rounded-full border-[1.5px] border-outline bg-surface-container-lowest p-0",
            // The stroke, shadow and fill ease like the thumb. The halo and state layer appear at once.
            "transition-[background-color,border-color,box-shadow] duration-150 ease-out motion-reduce:transition-none",
            "data-checked:border-primary data-checked:bg-primary",
            // Figma has no Focus variant, so this is Button's ring.
            "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary",
            // Hover and pressed thicken the stroke to 2px with an inset shadow, so the thumb does not shift.
            "not-data-disabled:data-unchecked:group-hover/control:border-on-surface not-data-disabled:data-unchecked:group-hover/control:shadow-[inset_0_0_0_0.5px_var(--color-on-surface)]",
            "not-data-disabled:data-checked:group-hover/control:shadow-[inset_0_0_0_0.5px_var(--color-primary)]",
            "not-data-disabled:data-unchecked:group-active/control:border-on-surface not-data-disabled:data-unchecked:group-active/control:bg-surface-container-high-hover not-data-disabled:data-unchecked:group-active/control:shadow-[inset_0_0_0_0.5px_var(--color-on-surface)]",
            // Halo: a 2px ring 1px outside the track, on an on-switch. `-inset-[4.5px]` is 3px outside the border.
            "not-data-disabled:data-checked:group-hover/control:before:absolute not-data-disabled:data-checked:group-hover/control:before:-inset-[4.5px] not-data-disabled:data-checked:group-hover/control:before:rounded-full not-data-disabled:data-checked:group-hover/control:before:border-2 not-data-disabled:data-checked:group-hover/control:before:border-primary-container",
            // State layer: a translucent fill over the whole track and thumb, as Button's Overlay state.
            "not-data-disabled:data-checked:group-hover/control:after:pointer-events-none not-data-disabled:data-checked:group-hover/control:after:absolute not-data-disabled:data-checked:group-hover/control:after:-inset-[1.5px] not-data-disabled:data-checked:group-hover/control:after:rounded-full not-data-disabled:data-checked:group-hover/control:after:bg-primary-hover",
            "not-data-disabled:data-checked:group-active/control:after:bg-primary-pressed",
            // Disabled recolors the track and thumb; nothing is dimmed except the label and description.
            "data-disabled:pointer-events-none data-disabled:data-unchecked:border-outline-variant data-disabled:data-unchecked:bg-surface-container-low",
            "data-disabled:data-checked:border-surface-container-highest data-disabled:data-checked:bg-surface-container-highest",
          )}
          {...props}
        >
          <SwitchPrimitive.Thumb
            data-slot="switch-thumb"
            // Figma does not print the thumb's position: 3px from the track's edge, so 1.5px inside the border.
            // Figma has no motion spec either, so the motion is luna-ui's own: short, and off for reduced motion.
            className={cn(
              "absolute top-1/2 left-[1.5px] size-3.5 -translate-y-1/2 rounded-full bg-outline transition-[translate] duration-150 ease-out motion-reduce:transition-none",
              "data-checked:translate-x-4 data-checked:bg-surface-container-lowest",
              "data-disabled:data-unchecked:bg-outline-variant",
            )}
          />
        </SwitchPrimitive.Root>
      }
    />
  )
}

export { Switch }
export type { SwitchProps }
