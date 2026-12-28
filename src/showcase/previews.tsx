import { BadgePreview } from "./previews/badge"
import { ButtonPreview } from "./previews/button"

/** Live examples for components that are built, keyed by registry slug. */
export const previews: Record<string, React.ComponentType> = {
  badge: BadgePreview,
  button: ButtonPreview,
}
