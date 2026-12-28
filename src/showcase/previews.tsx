import { BadgePreview } from "./previews/badge"
import { ButtonPreview } from "./previews/button"
import { CardPreview } from "./previews/card"
import { CheckboxPreview } from "./previews/checkbox"
import { ChipPreview } from "./previews/chip"
import { ContainerPreview } from "./previews/container"
import { InputPreview } from "./previews/input"
import { MenuPreview } from "./previews/menu"
import { MessagePreview } from "./previews/message"
import { ModalPreview } from "./previews/modal"
import { PaginatorPreview } from "./previews/paginator"
import { PopoverPreview } from "./previews/popover"
import { RadioPreview } from "./previews/radio"
import { SearchPreview } from "./previews/search"
import { SelectPreview } from "./previews/select"
import { SwitchPreview } from "./previews/switch"
import { TablePreview } from "./previews/table"
import { TooltipPreview } from "./previews/tooltip"

/** Live examples for components that are built, keyed by registry slug. */
export const previews: Record<string, React.ComponentType> = {
  badge: BadgePreview,
  button: ButtonPreview,
  card: CardPreview,
  checkbox: CheckboxPreview,
  chip: ChipPreview,
  container: ContainerPreview,
  input: InputPreview,
  menu: MenuPreview,
  message: MessagePreview,
  modal: ModalPreview,
  paginator: PaginatorPreview,
  popover: PopoverPreview,
  radio: RadioPreview,
  search: SearchPreview,
  select: SelectPreview,
  switch: SwitchPreview,
  table: TablePreview,
  tooltip: TooltipPreview,
}
