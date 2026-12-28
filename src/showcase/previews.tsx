import { BadgePreview } from "./previews/badge"
import { ButtonPreview } from "./previews/button"
import { CardPreview } from "./previews/card"
import { CheckboxPreview } from "./previews/checkbox"
import { ContainerPreview } from "./previews/container"
import { InputPreview } from "./previews/input"
import { RadioPreview } from "./previews/radio"
import { SelectPreview } from "./previews/select"
import { SwitchPreview } from "./previews/switch"
import { TooltipPreview } from "./previews/tooltip"

/** Live examples for components that are built, keyed by registry slug. */
export const previews: Record<string, React.ComponentType> = {
  badge: BadgePreview,
  button: ButtonPreview,
  card: CardPreview,
  checkbox: CheckboxPreview,
  container: ContainerPreview,
  input: InputPreview,
  radio: RadioPreview,
  select: SelectPreview,
  switch: SwitchPreview,
  tooltip: TooltipPreview,
}
