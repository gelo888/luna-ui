import { BadgePreview } from "./previews/badge"
import { ButtonPreview } from "./previews/button"
import { CheckboxPreview } from "./previews/checkbox"
import { InputPreview } from "./previews/input"
import { RadioPreview } from "./previews/radio"
import { SwitchPreview } from "./previews/switch"

/** Live examples for components that are built, keyed by registry slug. */
export const previews: Record<string, React.ComponentType> = {
  badge: BadgePreview,
  button: ButtonPreview,
  checkbox: CheckboxPreview,
  input: InputPreview,
  radio: RadioPreview,
  switch: SwitchPreview,
}
