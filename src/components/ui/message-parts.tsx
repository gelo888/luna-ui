import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react"

import { cn } from "@/lib/utils"

/*
 * What Message, Toast and ValidationMessage share (Figma's Messages page): the four states, their icons, and the
 * state-coloured action button and dismiss icon (`_Message Button`, `_Message Dismiss`). Not exported from luna-ui.
 */

type MessageState = "info" | "caution" | "error" | "success"

// Figma's icons are Material outlines. Lucide has no filled warning, so the same outlined glyph is used for every state.
const messageIcons = { info: Info, caution: TriangleAlert, error: CircleAlert, success: CircleCheck }

// Class names are written out in full so Tailwind can find them.
/** The title, icon and button label on a tinted box: the state's `color/on/<state>/container`. */
const messageTextClass: Record<MessageState, string> = {
  info: "text-on-info-container",
  caution: "text-on-caution-container",
  error: "text-on-error-container",
  success: "text-on-success-container",
}

/** The 20px icon of a banner or toast, in the state's text color. */
function MessageIcon({ state, className }: { state: MessageState; className?: string }) {
  const Icon = messageIcons[state]
  return <Icon aria-hidden className={cn("size-5 shrink-0", messageTextClass[state], className)} />
}

const messageButtonStateClass: Record<MessageState, string> = {
  info: "border-info-stroke text-on-info-container hover:border-info-border active:border-info-border",
  caution: "border-caution-stroke text-on-caution-container hover:border-caution-border active:border-caution-border",
  error: "border-error-stroke text-on-error-container hover:border-error-border active:border-error-border",
  // Figma's success button uses `success/stroke` at rest and `success/border` on hover, as the others do.
  success: "border-success-stroke text-on-success-container hover:border-success-border active:border-success-border",
}

/** `_Message Button`: 26px high, an outline in the state's color that darkens on hover; pressed adds a 10% overlay. */
function messageButtonClass(state: MessageState) {
  return cn(
    "inline-flex h-[26px] shrink-0 cursor-pointer items-center justify-center gap-xxsmall rounded-xs border px-xsmall text-label-large whitespace-nowrap select-none",
    // Luna's focus ring: 2px, `color/primary`, 2px outside.
    "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary",
    "active:bg-surface-overlay-neutral-10",
    messageButtonStateClass[state],
  )
}

/** `_Message Dismiss`: a 20px box with a 14px ✕ (put an `X` of `size-3.5` inside), and a 28px hit area. */
const messageDismissClass = cn(
  "relative flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-xs text-on-surface-variant before:absolute before:-inset-1 before:content-['']",
  "hover:bg-surface-overlay-neutral-10 hover:text-on-surface active:bg-surface-overlay-neutral-20 active:text-on-surface",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary",
)

export { MessageIcon, messageButtonClass, messageDismissClass, messageIcons, messageTextClass }
export type { MessageState }
