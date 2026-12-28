import { createCn } from "cn/config"

// Luna's type styles (`text-label-large`, ...) are the `--text-*` sizes in src/styles/tokens.css. Without this list
// `cn` reads them as text colors and drops one of the two when a color class follows, such as
// `cn("text-label-large", "text-on-surface")`.
const typeStyles = [
  "display-large",
  "display-medium",
  "display-small",
  "headline-large",
  "headline-medium",
  "headline-small",
  "title-large",
  "title-medium",
  "title-small",
  "body-large",
  "body-medium",
  "body-small",
  "label-large",
  "label-medium",
  "label-small",
  "nav-link-label",
  "mono",
]

export const cn = createCn({ extend: { theme: { text: typeStyles } } })
