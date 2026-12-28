import { Field } from "@base-ui/react/field"

import { InfoPopover } from "@/components/ui/info-popover"
import type { PopoverInfo } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

type ControlFieldProps = {
  /** `item` for a radio inside a group, `root` for a control that stands alone. */
  as: "root" | "item"
  /** The `data-slot` of the whole field. */
  slot: string
  /** The Base UI control. It can style itself from hover on the label with `group-hover/control:`. */
  control: React.ReactNode
  label: React.ReactNode
  description?: React.ReactNode
  /** Figma's info icon, after the label. It sits outside the `<label>`, so opening it does not toggle the control. */
  info?: PopoverInfo
  disabled?: boolean
  className?: string
  /** The control's width plus the 8px gap, so the description lines up under the label. */
  descriptionIndent: "pl-6" | "pl-11"
}

/**
 * The layout Checkbox, Radio and Switch share in Figma: the control and its label on one row, an
 * optional description under it. Clicking the label toggles the control, and the label and
 * description are dimmed when disabled. Not exported from luna-ui.
 */
function ControlField({
  as,
  slot,
  control,
  label,
  description,
  info,
  disabled,
  className,
  descriptionIndent,
}: ControlFieldProps) {
  const Wrapper = as === "item" ? Field.Item : Field.Root

  return (
    <Wrapper data-slot={slot} disabled={disabled} className={cn("flex flex-col gap-xxxsmall", className)}>
      <div className="flex items-center gap-xxsmall">
        <Field.Label className="group/control flex min-w-0 items-center gap-xsmall text-label-large text-on-surface">
          {control}
          <span className="group-data-disabled/control:opacity-60">{label}</span>
        </Field.Label>
        {info && <InfoPopover size={18} {...info} />}
      </div>
      {description && (
        <Field.Description
          className={cn("text-body-small text-on-surface-variant data-disabled:opacity-60", descriptionIndent)}
        >
          {description}
        </Field.Description>
      )}
    </Wrapper>
  )
}

export { ControlField }
