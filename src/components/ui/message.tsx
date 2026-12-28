import { X } from "lucide-react"
import * as React from "react"

import {
  MessageIcon,
  messageButtonClass,
  messageDismissClass,
  messageTextClass,
  type MessageState,
} from "@/components/ui/message-parts"
import { cn } from "@/lib/utils"

// Class names are written out in full so Tailwind can find them. Figma draws success with `success/stroke`, not
// `success/border` as the other three do.
const bannerClass: Record<MessageState, string> = {
  info: "border-info-border bg-info-container",
  caution: "border-caution-border bg-caution-container",
  error: "border-error-border bg-error-container",
  success: "border-success-stroke bg-success-container",
}

type MessageAction = { label: string; onClick?: () => void }

type MessageProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** Figma's State. Defaults to `info`. */
  state?: MessageState
  /** One sentence that states the condition. It takes the state's color. */
  title: React.ReactNode
  /** Context or consequence that the title cannot carry. It may hold a link. */
  children?: React.ReactNode
  /** Up to two buttons, on the right. Each is an outline in the state's color. */
  actions?: readonly [MessageAction] | readonly [MessageAction, MessageAction]
  /** Shows the ✕ at the end. The banner does not remove itself: this is where the screen hides it. */
  onDismiss?: () => void
  /** The ✕'s accessible name. Defaults to "Dismiss". */
  dismissLabel?: string
}

/**
 * A banner for a page or a container: full width of its parent, with an optional action and dismiss. Several
 * banners are the screen's to order (error above caution above info, three at most).
 */
function Message({
  state = "info",
  title,
  children,
  actions,
  onDismiss,
  dismissLabel = "Dismiss",
  className,
  ...props
}: MessageProps) {
  return (
    <div
      data-slot="message"
      data-state={state}
      className={cn(
        "flex w-full items-start gap-small rounded-[6px] border px-medium py-small",
        bannerClass[state],
        className,
      )}
      {...props}
    >
      <MessageIcon state={state} />

      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-small gap-y-xsmall">
        {/* The text takes the room it needs and the buttons wrap below it when the banner is narrow. */}
        <div className="min-w-60 flex-1 space-y-0.5">
          <p className={cn("text-label-large font-semibold", messageTextClass[state])}>{title}</p>
          {children && <div className="text-body-medium text-on-surface">{children}</div>}
        </div>
        {actions && (
          <div className="flex shrink-0 items-center gap-xsmall py-xxsmall">
            {actions.map((action) => (
              <button key={action.label} type="button" onClick={action.onClick} className={messageButtonClass(state)}>
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {onDismiss && (
        <button type="button" aria-label={dismissLabel} onClick={onDismiss} className={messageDismissClass}>
          <X aria-hidden className="size-3.5" />
        </button>
      )}
    </div>
  )
}

export { Message }
export type { MessageProps, MessageAction }
