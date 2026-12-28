"use client"

import { Menu as MenuPrimitive } from "@base-ui/react/menu"

import { cn } from "@/lib/utils"

import { Button } from "./button"
import {
  MenuRowContent,
  MenuTick,
  menuIndicatorClass,
  menuLabelClass,
  menuPanelClass,
  menuRowClass,
  menuSectionLabelClass,
  menuSeparatorClass,
} from "./menu-parts"

type MenuProps = Pick<MenuPrimitive.Root.Props, "open" | "defaultOpen" | "onOpenChange" | "modal" | "children">

/**
 * A menu of actions that opens from any trigger. Put a `MenuTrigger` and a `MenuContent` inside.
 * For choosing a value in a form field, use Select instead.
 */
function Menu(props: MenuProps) {
  return <MenuPrimitive.Root {...props} />
}

type MenuTriggerProps = Omit<MenuPrimitive.Trigger.Props, "handle" | "payload">

/**
 * What opens the menu. By default it is a secondary Button with a chevron; pass `render` to use another
 * element, such as `<Button variant="icon" aria-label="More actions">…</Button>`. The trigger must be
 * focusable, and an icon-only trigger needs an `aria-label`.
 */
function MenuTrigger({ render = <Button variant="secondary" dropdown />, ...props }: MenuTriggerProps) {
  return <MenuPrimitive.Trigger render={render} {...props} />
}

type MenuContentProps = MenuPrimitive.Popup.Props & Pick<MenuPrimitive.Positioner.Props, "side" | "align" | "sideOffset">

/** The floating panel. 280px wide as in Figma, below the trigger and aligned to its start. */
function MenuContent({ side = "bottom", align = "start", sideOffset = 4, className, ...props }: MenuContentProps) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner side={side} align={align} sideOffset={sideOffset} className="z-50">
        <MenuPrimitive.Popup data-slot="menu-content" className={cn(menuPanelClass, "w-70 max-w-(--available-width)", className)} {...props} />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

type MenuRowProps = {
  /** The label. One short line; it is truncated with an ellipsis if it does not fit. */
  children: string
  /** A second line under the label. */
  subtitle?: string
  /** A neutral count badge at the end. */
  count?: number
  /** A 24px leading icon. Give every row in a menu an icon, or none. */
  icon?: React.ReactNode
}

type MenuItemProps = MenuRowProps & Pick<MenuPrimitive.Item.Props, "onClick" | "disabled" | "closeOnClick" | "className">

/** A row that does something when chosen, then closes the menu. */
function MenuItem({ children, subtitle, count, icon, className, ...props }: MenuItemProps) {
  return (
    <MenuPrimitive.Item data-slot="menu-item" label={children} className={cn(menuRowClass, className)} {...props}>
      <MenuRowContent icon={icon} subtitle={subtitle} count={count} label={<span className={menuLabelClass}>{children}</span>} />
    </MenuPrimitive.Item>
  )
}

type MenuCheckboxItemProps = MenuRowProps &
  Pick<MenuPrimitive.CheckboxItem.Props, "checked" | "defaultChecked" | "onCheckedChange" | "disabled" | "closeOnClick" | "className">

/** A row with a checkbox, for turning something on or off. The menu stays open while choosing. */
function MenuCheckboxItem({ children, subtitle, count, icon, className, ...props }: MenuCheckboxItemProps) {
  return (
    <MenuPrimitive.CheckboxItem data-slot="menu-checkbox-item" label={children} className={cn(menuRowClass, className)} {...props}>
      <MenuRowContent checkbox icon={icon} subtitle={subtitle} count={count} label={<span className={menuLabelClass}>{children}</span>} />
    </MenuPrimitive.CheckboxItem>
  )
}

type MenuRadioGroupProps = {
  /** A section label above the rows. Without one, name the group with `aria-label`. */
  label?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  disabled?: boolean
  children: React.ReactNode
  "aria-label"?: string
}

/** A set of `MenuRadioItem` rows, of which one is chosen. */
function MenuRadioGroup({ label, children, onValueChange, ...props }: MenuRadioGroupProps) {
  return (
    <MenuPrimitive.RadioGroup data-slot="menu-radio-group" onValueChange={onValueChange && ((value) => onValueChange(value as string))} {...props}>
      {label && <MenuPrimitive.GroupLabel className={menuSectionLabelClass}>{label}</MenuPrimitive.GroupLabel>}
      {children}
    </MenuPrimitive.RadioGroup>
  )
}

type MenuRadioItemProps = MenuRowProps & { value: string } & Pick<MenuPrimitive.RadioItem.Props, "disabled" | "closeOnClick" | "className">

/** A row in a `MenuRadioGroup`. The chosen row is bold and has a check mark at the end. */
function MenuRadioItem({ children, subtitle, count, icon, className, ...props }: MenuRadioItemProps) {
  return (
    <MenuPrimitive.RadioItem data-slot="menu-radio-item" label={children} className={cn(menuRowClass, className)} {...props}>
      <MenuRowContent icon={icon} subtitle={subtitle} count={count} label={<span className={menuLabelClass}>{children}</span>} />
      <MenuPrimitive.RadioItemIndicator className={menuIndicatorClass}>
        <MenuTick />
      </MenuPrimitive.RadioItemIndicator>
    </MenuPrimitive.RadioItem>
  )
}

/** Rows under a section label (2–3 words). */
function MenuGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <MenuPrimitive.Group data-slot="menu-group">
      <MenuPrimitive.GroupLabel className={menuSectionLabelClass}>{label}</MenuPrimitive.GroupLabel>
      {children}
    </MenuPrimitive.Group>
  )
}

/** A line between groups of related rows. */
function MenuSeparator() {
  return <MenuPrimitive.Separator data-slot="menu-separator" className={menuSeparatorClass} />
}

export { Menu, MenuCheckboxItem, MenuContent, MenuGroup, MenuItem, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuTrigger }
export type { MenuCheckboxItemProps, MenuContentProps, MenuItemProps, MenuProps, MenuRadioGroupProps, MenuRadioItemProps, MenuTriggerProps }
