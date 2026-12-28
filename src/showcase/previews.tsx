import { BadgePreview } from "./previews/badge"
import { ButtonPreview } from "./previews/button"
import { InputPreview } from "./previews/input"

/** Live examples for components that are built, keyed by registry slug. */
export const previews: Record<string, React.ComponentType> = {
  badge: BadgePreview,
  button: ButtonPreview,
  input: InputPreview,
}
