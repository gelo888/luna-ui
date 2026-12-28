import * as React from "react"

import { Button } from "@/components/ui/button"
import { messageIcons, type MessageState } from "@/components/ui/message-parts"
import { cn } from "@/lib/utils"

// Class names are written out in full so Tailwind can find them. The info message is grey, as Figma draws it
// (`color/status/info/*`); the other three use their `on/*/container` text and a status-colored icon.
const textClass: Record<MessageState, string> = {
  info: "text-status-info-on-container",
  caution: "text-on-caution-container",
  error: "text-on-error-container",
  success: "text-on-success-container",
}

const iconClass: Record<MessageState, string> = {
  info: "text-status-info-default",
  caution: "text-status-caution-default",
  error: "text-error",
  success: "text-on-success-container",
}

const fillClass: Record<MessageState, string> = {
  info: "bg-info-container",
  caution: "bg-caution-container",
  error: "bg-error-container",
  success: "bg-success-container",
}

/** The 16px loading spinner that takes the place of the icon: a neutral track and a primary arc. */
function Spinner() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" strokeWidth={3} className="size-4 animate-spin">
      <circle cx="12" cy="12" r="10" className="stroke-surface-overlay-neutral-10" />
      <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" className="stroke-primary" />
    </svg>
  )
}

type ValidationMessageShared = Omit<React.ComponentProps<"div">, "children" | "title"> & {
  /** The message. In a sectional banner this is the first line, set a little heavier than the list under it. */
  children: React.ReactNode
}

/** An inline message is one line; a sectional banner is a tinted box with room for a list and one link. */
type ValidationMessageStyle =
  | { variant?: "inline"; items?: never; link?: never }
  | {
      variant: "sectional"
      /** Things to fix, as a bullet list under the first line. */
      items?: React.ReactNode[]
      /** One link at the end of the text, for more detail or a next step. Its label says where it goes. */
      link?: { label: string; href: string }
    }

type ValidationMessageState = {
  /** Figma's State. Defaults to `info`. */
  state?: MessageState
  /** Shows a spinner in place of the icon, and sets `role="status"`. Only a sectional `info` banner loads. */
  loading?: boolean
  /** Shows a Retry button at the end. Only an `error` has one. */
  onRetry?: () => void
  /** The Retry button's label. */
  retryLabel?: string
}

type ValidationMessageProps = ValidationMessageShared & ValidationMessageStyle & ValidationMessageState

/**
 * A note about the thing next to it: a field, a group of fields, or a form. It sits in the flow of the page and
 * does not float, dismiss itself or block anything. Link it to its field with `aria-describedby`, and give an
 * error `role="alert"` when it appears after the person acts.
 */
function ValidationMessage({
  state = "info",
  variant = "inline",
  children,
  items,
  link,
  loading,
  onRetry,
  retryLabel = "Retry",
  role,
  className,
  ...props
}: ValidationMessageProps) {
  const sectional = variant === "sectional"
  const isLoading = loading && sectional && state === "info"
  const Icon = messageIcons[state]
  return (
    <div
      data-slot="validation-message"
      data-variant={variant}
      data-state={state}
      data-loading={isLoading ? "" : undefined}
      // A loading banner is announced as the content it describes loads.
      role={role ?? (isLoading ? "status" : undefined)}
      aria-busy={isLoading || undefined}
      className={cn(
        "flex items-start gap-xxsmall text-body-medium font-medium",
        textClass[state],
        sectional && cn("rounded-sm px-small py-xsmall", fillClass[state]),
        className,
      )}
      {...props}
    >
      <span aria-hidden className="flex h-5 w-4 shrink-0 items-center justify-center">
        {isLoading ? <Spinner /> : <Icon className={cn("size-4", iconClass[state])} />}
      </span>

      <div className={cn("min-w-0", sectional && "flex-1")}>
        <p>
          {children}
          {link && (
            <>
              {" "}
              <a
                href={link.href}
                // Underlined so it is not marked by color alone, the banner's text color, and a thicker line on hover.
                className="rounded-xs underline underline-offset-2 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {link.label}
              </a>
            </>
          )}
        </p>
        {items && items.length > 0 && (
          <ul className="mt-xxsmall list-inside list-disc space-y-xxsmall font-normal">
            {items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        )}
      </div>

      {onRetry && state === "error" && (
        // The button is 24px in a 20px line, so it hangs over the line instead of making the message taller.
        <Button variant="tertiary" size="small" className="-my-0.5 rounded-xs" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  )
}

export { ValidationMessage }
export type { ValidationMessageProps }
