import { Field } from "@base-ui/react/field"

import { InfoPopover } from "@/components/ui/info-popover"
import type { PopoverInfo } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

type InputProps = Omit<Field.Control.Props, "className" | "children"> & {
  /** Always shown: Luna requires a visible label. It floats onto the border when the field is focused or filled. */
  label: React.ReactNode
  /** Marks the field as required, with Luna's red asterisk after the label. */
  required?: boolean
  /** Figma's helper icon after the label: it opens a Popover with more detail. `label` names its button. */
  info?: PopoverInfo
  /** Text under the field, for constraints that should always be visible. */
  helperText?: React.ReactNode
  /** Error message. Setting it also marks the field as invalid. */
  error?: React.ReactNode
  /** Success message, for results of async validation such as "Username is available". */
  success?: React.ReactNode
  /** Marks the field invalid without a message. */
  invalid?: boolean
  /** Content at the end of the field, such as a unit or a password toggle. */
  trailing?: React.ReactNode
  /** Applied to the whole field, so it can override the default 200–500px width. */
  className?: string
}

/** A single-line text field with a floating label and messages. */
function Input({
  label,
  required,
  info,
  helperText,
  error,
  success,
  invalid,
  trailing,
  disabled,
  className,
  ...props
}: InputProps) {
  const hasMessages = Boolean(helperText || error || success)

  return (
    <Field.Root
      data-slot="input"
      disabled={disabled}
      invalid={invalid ?? Boolean(error)}
      className={cn(
        // The 8px top padding is head-room for the floated label.
        "group/field flex w-full min-w-(--size-control-min-width) max-w-(--size-control-max-width) flex-col pt-xsmall",
        "[--field-accent:var(--color-primary)] data-invalid:[--field-accent:var(--color-error)]",
        className,
      )}
    >
      <div
        className={cn(
          "relative flex h-10 items-center gap-xsmall rounded-sm border border-outline bg-surface-container-lowest pr-xsmall pl-small",
          "hover:border-on-surface",
          // Focus is a 3px inside border: the 1px border plus a 2px inset shadow, so nothing shifts.
          "group-data-focused/field:border-(--field-accent) group-data-focused/field:shadow-[inset_0_0_0_2px_var(--field-accent)]",
          "group-data-invalid/field:border-error",
          "has-[input[readonly]]:border-outline-variant",
          "group-data-disabled/field:pointer-events-none group-data-disabled/field:border-outline-variant group-data-disabled/field:bg-surface-container-low",
        )}
      >
        <Field.Control
          disabled={disabled}
          required={required}
          className={cn(
            "h-full min-w-0 flex-1 bg-transparent text-body-medium text-on-surface outline-none",
            // The placeholder only appears once the label has floated out of the way.
            "placeholder:text-transparent group-data-focused/field:placeholder:text-on-surface-variant",
            "disabled:text-text-disabled",
          )}
          {...props}
        />
        {/* Figma's label zone: the label and the info icon float together onto the border. The zone ignores clicks, so
            they reach the input, except on the icon. */}
        <div
          className={cn(
            "pointer-events-none absolute top-1/2 left-small flex -translate-y-1/2 items-center gap-0.5",
            "group-data-focused/field:top-0 group-data-focused/field:-ml-1 group-data-focused/field:bg-surface-container-lowest group-data-focused/field:px-1",
            "group-data-filled/field:top-0 group-data-filled/field:-ml-1 group-data-filled/field:bg-surface-container-lowest group-data-filled/field:px-1",
          )}
        >
          <Field.Label
            className={cn(
              "text-body-medium text-on-surface-variant",
              "group-data-focused/field:text-label-medium group-data-filled/field:text-label-medium",
              "group-data-focused/field:text-(--field-accent)",
              "group-data-invalid/field:text-error",
              "group-data-disabled/field:text-text-disabled",
            )}
          >
            {label}
            {required && (
              <span aria-hidden className="text-label-large text-error">
                {" "}
                *
              </span>
            )}
          </Field.Label>
          {info && <InfoPopover size={14} {...info} />}
        </div>
        {trailing && <div className="flex shrink-0 items-center">{trailing}</div>}
      </div>

      {hasMessages && (
        <div className="space-y-xxsmall pt-xxsmall pl-small text-body-small">
          {helperText && <Field.Description className="text-on-surface-variant">{helperText}</Field.Description>}
          {error && (
            <Field.Error match className="text-error">
              {error}
            </Field.Error>
          )}
          {success && !error && <Field.Description className="text-positive-text">{success}</Field.Description>}
        </div>
      )}
    </Field.Root>
  )
}

export { Input }
export type { InputProps }
