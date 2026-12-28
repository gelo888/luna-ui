import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import type { PopoverInfo } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

import { ControlField } from "./control-field"

type CheckboxProps = Omit<CheckboxPrimitive.Root.Props, "className" | "children" | "render" | "parent"> & {
  /** Always shown: Luna requires a visible label. Clicking it toggles the checkbox. */
  label: React.ReactNode
  /** Text under the label, for extra detail about the choice. */
  description?: React.ReactNode
  /** Figma's info icon after the label: it opens a Popover with more detail. `label` names its button. */
  info?: PopoverInfo
  /** Applied to the whole field, so it can set margins or width. */
  className?: string
}

/** A 16px box for one yes-or-no choice, with its label and an optional description. */
function Checkbox({ label, description, info, disabled, className, ...props }: CheckboxProps) {
  return (
    <ControlField
      as="root"
      slot="checkbox"
      label={label}
      description={description}
      info={info}
      disabled={disabled}
      className={className}
      descriptionIndent="pl-6"
      control={
        <CheckboxPrimitive.Root
          data-slot="checkbox-control"
          disabled={disabled}
          className={cn(
            "relative flex size-4 shrink-0 items-center justify-center rounded-xs border-[1.5px] border-outline bg-surface-container-lowest p-0 text-on-primary",
            "data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary",
            // Figma has no Focus variant, so this is Button's ring.
            "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary",
            // Hover thickens the stroke. A filled box also gets Figma's halo: a 2px ring 1px outside it
            // (`-inset-1.25`: 3px outside the 2px hover border, since insets count from the padding box).
            "not-data-disabled:group-hover/control:border-2",
            "not-data-disabled:data-unchecked:group-hover/control:border-on-surface",
            // Checked and indeterminate are the two states without `data-unchecked`.
            "not-data-disabled:not-data-unchecked:group-hover/control:after:absolute not-data-disabled:not-data-unchecked:group-hover/control:after:-inset-1.25 not-data-disabled:not-data-unchecked:group-hover/control:after:rounded-[7px] not-data-disabled:not-data-unchecked:group-hover/control:after:border-2 not-data-disabled:not-data-unchecked:group-hover/control:after:border-primary-container",
            "data-disabled:pointer-events-none data-disabled:opacity-60 data-disabled:data-unchecked:bg-surface-container-low",
          )}
          {...props}
        >
          <CheckboxPrimitive.Indicator
            data-slot="checkbox-indicator"
            // Figma dims the check mark 0.6 on top of the box's own 0.6. The dash is not dimmed again.
            className="flex data-checked:data-disabled:opacity-60"
            render={(indicatorProps, state) => (
              <span {...indicatorProps}>{state.indeterminate ? <DashIcon /> : <CheckIcon />}</span>
            )}
          />
        </CheckboxPrimitive.Root>
      }
    />
  )
}

/** Figma's own 9x7 vector, not a Lucide icon, so the proportions match. */
function CheckIcon() {
  return (
    <svg aria-hidden width="9" height="7" viewBox="0 0 9 7" fill="none" stroke="currentColor" strokeWidth="2" className="block">
      <path d="M1 3.5 3.25 5.75 8 1" />
    </svg>
  )
}

function DashIcon() {
  return <span aria-hidden className="block h-0.5 w-2 bg-current" />
}

export { Checkbox }
export type { CheckboxProps }
