import { Field } from "@base-ui/react/field"
import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"

import { cn } from "@/lib/utils"

type RadioGroupProps<Value = string> = Omit<RadioGroupPrimitive.Props<Value>, "className" | "render"> & {
  /** Applied to the group, so it can override the default vertical stack. */
  className?: string
}

/**
 * Holds the radios and the selected value. Figma designs no group label, so name the group
 * with `aria-label` or `aria-labelledby`.
 */
function RadioGroup<Value = string>({ className, ...props }: RadioGroupProps<Value>) {
  return (
    <Field.Root disabled={props.disabled}>
      <RadioGroupPrimitive
        data-slot="radio-group"
        className={cn("flex flex-col items-start gap-xsmall", className)}
        {...props}
      />
    </Field.Root>
  )
}

type RadioProps = Omit<RadioPrimitive.Root.Props, "className" | "children" | "render"> & {
  /** Always shown: Luna requires a visible label. Clicking it selects the radio. */
  label: React.ReactNode
  /** Text under the label, for extra detail about the choice. */
  description?: React.ReactNode
  /** Applied to the whole item, so it can set margins or width. */
  className?: string
}

/** A 16px circle for one option of a group, with its label and an optional description. */
function Radio({ label, description, disabled, className, ...props }: RadioProps) {
  return (
    <Field.Item data-slot="radio" disabled={disabled} className={cn("flex flex-col gap-xxxsmall", className)}>
      <Field.Label className="group/radio flex items-center gap-xsmall text-label-large text-on-surface">
        <RadioPrimitive.Root
          data-slot="radio-control"
          disabled={disabled}
          className={cn(
            "relative flex size-4 shrink-0 items-center justify-center rounded-full border-[1.5px] border-outline bg-surface-container-lowest p-0",
            "data-checked:border-primary",
            // Figma has no Focus variant, so this is Button's ring.
            "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary",
            // Hover thickens the stroke. A selected radio also gets Figma's halo: a 2px ring 1px outside it.
            "not-data-disabled:group-hover/radio:border-2",
            "not-data-disabled:data-unchecked:group-hover/radio:border-on-surface",
            "not-data-disabled:data-checked:group-hover/radio:after:absolute not-data-disabled:data-checked:group-hover/radio:after:-inset-[3px] not-data-disabled:data-checked:group-hover/radio:after:rounded-[10px] not-data-disabled:data-checked:group-hover/radio:after:border-2 not-data-disabled:data-checked:group-hover/radio:after:border-primary-container",
            "data-disabled:pointer-events-none data-disabled:opacity-60 data-disabled:data-unchecked:bg-surface-container-low",
          )}
          {...props}
        >
          <RadioPrimitive.Indicator
            data-slot="radio-indicator"
            className="size-2.5 rounded-full bg-primary"
          />
        </RadioPrimitive.Root>
        <span className="group-data-disabled/radio:opacity-60">{label}</span>
      </Field.Label>
      {description && (
        <Field.Description className="pl-6 text-body-small text-on-surface-variant data-disabled:opacity-60">
          {description}
        </Field.Description>
      )}
    </Field.Item>
  )
}

export { Radio, RadioGroup }
export type { RadioGroupProps, RadioProps }
