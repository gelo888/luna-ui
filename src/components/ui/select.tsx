"use client"

import { Field } from "@base-ui/react/field"
import { Select as SelectPrimitive } from "@base-ui/react/select"
import { Check, ChevronDown, X } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

type SelectOption = {
  value: string
  /** One short line. It is truncated with an ellipsis if it does not fit. */
  label: string
  /** A second line under the label. */
  subtitle?: string
  /** A neutral count badge at the end, such as how many items are in a category. */
  count?: number
  /** A 24px leading icon. Give every option an icon, or none. */
  icon?: React.ReactNode
  disabled?: boolean
}
/** A named group of options, with a section label above it. */
type SelectSection = { type: "section"; label: string; options: SelectOption[] }
/** A line between groups of options. */
type SelectSeparator = { type: "separator" }
type SelectEntry = SelectOption | SelectSection | SelectSeparator

const isSection = (entry: SelectEntry): entry is SelectSection => "type" in entry && entry.type === "section"
const isSeparator = (entry: SelectEntry): entry is SelectSeparator => "type" in entry && entry.type === "separator"
const optionsOf = (entries: SelectEntry[]): SelectOption[] =>
  entries.flatMap((entry) => (isSeparator(entry) ? [] : isSection(entry) ? entry.options : [entry]))

type SelectCommonProps = Pick<
  SelectPrimitive.Root.Props<string, boolean>,
  "name" | "disabled" | "readOnly" | "required" | "open" | "defaultOpen" | "onOpenChange" | "form" | "id"
> & {
  options: SelectEntry[]
  /** Shown in the field while nothing is chosen. In the labelled field it only appears once the label has floated. */
  placeholder?: string
  /** The row shown when there are no options. */
  emptyText?: string
  /** Applied to the whole field, so it can override the default 200–500px width. */
  className?: string
}

type SelectSizeProps =
  | {
      /** The 40px field with a floating label, for forms and settings pages. */
      size?: "default"
      /** Always shown: Luna requires a visible label. It floats onto the border when the field is open or filled. */
      label: React.ReactNode
      /** Text under the field, for constraints that should always be visible. */
      helperText?: React.ReactNode
      /** Error message. Setting it also marks the field as invalid. */
      error?: React.ReactNode
      /** Success message. */
      success?: React.ReactNode
      /** Marks the field invalid without a message. */
      invalid?: boolean
      leadingIcon?: never
      clearable?: never
      "aria-label"?: string
    }
  | {
      /** The 32px field for tables, filter headers and other compact places. It has no label. */
      size: "small"
      label?: never
      /** The small field has no visible label, so it must be named. */
      "aria-label": string
      leadingIcon?: React.ReactNode
      /** Shows a button that clears the value, while there is one. */
      clearable?: boolean
      helperText?: never
      error?: never
      success?: never
      invalid?: never
    }

type SelectSelectionProps =
  | {
      multiple?: false
      value?: string | null
      defaultValue?: string | null
      onValueChange?: (value: string | null) => void
      formatSelected?: never
    }
  | {
      /** Lets people choose several options. The field then shows the chosen label, or "3 selected". */
      multiple: true
      value?: string[]
      defaultValue?: string[]
      onValueChange?: (value: string[]) => void
      /** The text for more than one chosen option, so it can be translated. */
      formatSelected?: (count: number) => string
    }

type SelectProps = SelectCommonProps & SelectSizeProps & SelectSelectionProps

const defaultFormatSelected = (count: number) => `${count} selected`

/** A field that opens a menu of options, for choosing one or several of a short, fixed list. */
function Select(props: SelectProps) {
  const {
    options,
    placeholder,
    emptyText = "No results found",
    className,
    size = "default",
    name,
    disabled,
    readOnly,
    required,
    open,
    defaultOpen,
    onOpenChange,
    form,
    id,
  } = props
  const small = size === "small"
  const multiple = props.multiple === true
  const flat = optionsOf(options)
  const items = flat.map(({ value, label }) => ({ value, label }))
  const labelOf = (value: string) => flat.find((option) => option.value === value)?.label ?? value
  const formatSelected = (multiple && props.formatSelected) || defaultFormatSelected

  if (process.env.NODE_ENV !== "production" && flat.some((o) => o.icon) && flat.some((o) => !o.icon)) {
    console.error("Select: give every option an icon, or none. Luna does not mix them in one menu.")
  }

  // The value is kept here so the clear button can reset it, whether or not the parent controls it.
  const controlled = props.value !== undefined
  const [inner, setInner] = React.useState<string | string[] | null>(props.defaultValue ?? (multiple ? [] : null))
  const current = controlled ? (props.value as string | string[] | null) : inner
  const hasValue = Array.isArray(current) ? current.length > 0 : current != null
  const setValue = (next: string | string[] | null) => {
    if (!controlled) setInner(next)
    if (multiple) (props.onValueChange as ((value: string[]) => void) | undefined)?.((next as string[] | null) ?? [])
    else (props.onValueChange as ((value: string | null) => void) | undefined)?.(next as string | null)
  }

  const text = (value: string | string[] | null) => {
    if (Array.isArray(value)) return value.length === 0 ? null : value.length === 1 ? labelOf(value[0]) : formatSelected(value.length)
    return value == null ? null : labelOf(value)
  }

  const hasMessages = !small && Boolean(props.helperText || props.error || props.success)
  const invalid = !small && (props.invalid ?? Boolean(props.error))

  return (
    <Field.Root
      data-slot="select"
      data-size={size}
      disabled={disabled}
      invalid={invalid}
      className={cn(
        "group/field flex w-full min-w-(--size-control-min-width) max-w-(--size-control-max-width) flex-col",
        // The 8px top padding is head-room for the floated label.
        !small && "pt-xsmall",
        "[--field-accent:var(--color-primary)] data-invalid:[--field-accent:var(--color-error)]",
        className,
      )}
    >
      <SelectPrimitive.Root
        items={items}
        multiple={multiple}
        value={current as never}
        onValueChange={setValue as never}
        name={name}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        form={form}
        id={id}
      >
        <div className="relative">
          <SelectPrimitive.Trigger
            data-slot="select-trigger"
            aria-label={small ? props["aria-label"] : undefined}
            className={cn(
              "peer flex w-full items-center rounded-sm border border-outline bg-surface-container-lowest text-left",
              small ? "h-8 gap-xsmall px-xsmall" : "h-10 gap-xsmall pr-xsmall pl-small",
              small && props.clearable && "pr-13.5",
              "hover:border-on-surface",
              // Focus is a 3px inside border: the 1px border plus a 2px inset shadow, so nothing shifts.
              "data-focused:border-(--field-accent) data-focused:shadow-[inset_0_0_0_2px_var(--field-accent)]",
              "data-popup-open:border-(--field-accent) data-popup-open:shadow-[inset_0_0_0_2px_var(--field-accent)]",
              small && "focus-visible:border-primary focus-visible:shadow-[inset_0_0_0_2px_var(--color-primary)]",
              "data-invalid:border-error",
              "data-readonly:border-outline-variant",
              "data-disabled:pointer-events-none data-disabled:border-outline-variant data-disabled:bg-surface-container-low",
            )}
          >
            {small && props.leadingIcon && (
              <span aria-hidden className="flex size-4 shrink-0 items-center justify-center text-on-surface-variant group-data-disabled/field:text-text-disabled [&_svg]:size-4">
                {props.leadingIcon}
              </span>
            )}
            <SelectPrimitive.Value
              className={cn(
                "min-w-0 flex-1 truncate text-body-medium text-on-surface",
                "group-data-disabled/field:text-text-disabled",
                small
                  ? "data-placeholder:text-on-surface-variant"
                  : // The placeholder only appears once the label has floated out of the way.
                    "data-placeholder:text-transparent group-data-focused/field:data-placeholder:text-on-surface-variant",
              )}
              placeholder={placeholder}
            >
              {() => text(current) ?? placeholder}
            </SelectPrimitive.Value>
            <SelectPrimitive.Icon
              aria-hidden
              className={cn("flex shrink-0 text-on-surface-variant group-data-disabled/field:text-text-disabled", small ? "size-4" : "size-[18px]")}
            >
              <ChevronDown className="size-full" />
            </SelectPrimitive.Icon>
          </SelectPrimitive.Trigger>

          {!small && (
            <Field.Label
              className={cn(
                "pointer-events-none absolute top-1/2 left-small -translate-y-1/2 text-body-medium text-on-surface-variant",
                "peer-data-focused:top-0 peer-data-focused:-ml-1 peer-data-focused:bg-surface-container-lowest peer-data-focused:px-1 peer-data-focused:text-label-medium peer-data-focused:text-(--field-accent)",
                "peer-data-popup-open:top-0 peer-data-popup-open:-ml-1 peer-data-popup-open:bg-surface-container-lowest peer-data-popup-open:px-1 peer-data-popup-open:text-label-medium peer-data-popup-open:text-(--field-accent)",
                "peer-data-filled:top-0 peer-data-filled:-ml-1 peer-data-filled:bg-surface-container-lowest peer-data-filled:px-1 peer-data-filled:text-label-medium",
                "group-data-invalid/field:text-error",
                "group-data-disabled/field:text-text-disabled",
              )}
            >
              {props.label}
              {required && (
                <span aria-hidden className="text-label-large text-error">
                  {" "}
                  *
                </span>
              )}
            </Field.Label>
          )}

          {small && props.clearable && hasValue && !disabled && !readOnly && (
            <button
              type="button"
              aria-label="Clear"
              onClick={() => setValue(multiple ? [] : null)}
              className="absolute top-1/2 right-8 flex size-3.5 -translate-y-1/2 items-center justify-center rounded-full text-on-surface-variant focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <X aria-hidden className="size-3.5" />
            </button>
          )}
        </div>

        <SelectPrimitive.Portal>
          <SelectPrimitive.Positioner alignItemWithTrigger={false} side="bottom" sideOffset={4} className="z-50">
            <SelectPrimitive.Popup
              data-slot="select-menu"
              className={cn(
                "max-h-(--available-height) w-(--anchor-width) overflow-y-auto rounded-[6px] border border-border-outline-variant bg-surface-container-lowest py-xsmall outline-none",
                // Elevation level 2: not drawn in Figma's menu, added so it separates from what is under it.
                "shadow-[var(--effect-elevation-level-2-offset-x)_var(--effect-elevation-level-2-offset-y)_var(--effect-elevation-level-2-blur)_var(--effect-elevation-level-2-spread)_var(--color-effect-elevation-level-2-shadow)]",
              )}
            >
              <SelectPrimitive.List>
                {flat.length === 0 && (
                  <div className="flex h-9 items-center justify-center px-medium text-body-medium text-on-surface-variant">
                    {emptyText}
                  </div>
                )}
                {options.map((entry, index) =>
                  isSeparator(entry) ? (
                    <SelectPrimitive.Separator key={`separator-${index}`} data-slot="select-separator" className="my-xxsmall h-px bg-border-outline-variant" />
                  ) : isSection(entry) ? (
                    <SelectPrimitive.Group key={`section-${entry.label}`}>
                      <SelectPrimitive.GroupLabel className="px-medium pt-xsmall pb-xxxsmall text-label-medium font-semibold text-on-surface-variant">
                        {entry.label}
                      </SelectPrimitive.GroupLabel>
                      {entry.options.map((option) => (
                        <Item key={option.value} option={option} multiple={multiple} />
                      ))}
                    </SelectPrimitive.Group>
                  ) : (
                    <Item key={entry.value} option={entry} multiple={multiple} />
                  ),
                )}
              </SelectPrimitive.List>
            </SelectPrimitive.Popup>
          </SelectPrimitive.Positioner>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>

      {hasMessages && !small && (
        <div className="space-y-xxsmall pt-xxsmall pl-small text-body-small">
          {props.helperText && <Field.Description className="text-on-surface-variant">{props.helperText}</Field.Description>}
          {props.error && (
            <Field.Error match className="text-error">
              {props.error}
            </Field.Error>
          )}
          {props.success && !props.error && <Field.Description className="text-positive-text">{props.success}</Field.Description>}
        </div>
      )}
    </Field.Root>
  )
}

function Item({ option, multiple }: { option: SelectOption; multiple: boolean }) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      value={option.value}
      label={option.label}
      disabled={option.disabled}
      className={cn(
        "group/item flex min-h-9 w-full cursor-default items-center gap-xsmall px-medium text-left outline-none select-none",
        "data-highlighted:not-data-[selected]:bg-surface-state-hover",
        "data-[selected]:bg-surface-state-selected active:bg-surface-state-selected",
        "data-disabled:pointer-events-none data-disabled:bg-surface-container-low",
      )}
    >
      {multiple && (
        <span
          aria-hidden
          className="flex size-4 shrink-0 items-center justify-center rounded-xs border-[1.5px] border-border-subtle bg-surface-container-lowest group-data-disabled/item:opacity-60 group-data-[selected]/item:border-primary group-data-[selected]/item:bg-primary"
        >
          <Check className="hidden size-3 stroke-3 text-on-primary group-data-[selected]/item:block" />
        </span>
      )}
      {option.icon && (
        <span aria-hidden className="flex size-6 shrink-0 items-center justify-center text-on-surface-variant [&_svg:not([class*='size-'])]:size-5">
          {option.icon}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-xxxsmall py-xsmall group-data-disabled/item:opacity-60">
        <SelectPrimitive.ItemText className="truncate text-body-medium text-on-surface group-data-[selected]/item:text-label-large">
          {option.label}
        </SelectPrimitive.ItemText>
        {option.subtitle && <span className="truncate text-body-small text-on-surface-variant">{option.subtitle}</span>}
      </span>
      {option.count !== undefined && (
        <span className="shrink-0 rounded-xs bg-badge-neutral-container px-xxsmall py-xxxsmall text-label-small font-semibold text-badge-neutral-on-container group-data-disabled/item:opacity-60">
          {option.count}
        </span>
      )}
      {!multiple && (
        <SelectPrimitive.ItemIndicator className="flex shrink-0 text-on-surface group-data-disabled/item:opacity-60">
          <Check aria-hidden className="size-[18px]" />
        </SelectPrimitive.ItemIndicator>
      )}
    </SelectPrimitive.Item>
  )
}

export { Select }
export type { SelectEntry, SelectOption, SelectProps, SelectSection, SelectSeparator }
