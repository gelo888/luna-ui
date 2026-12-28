"use client"

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { ChevronLeft, CircleHelp, X } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"

type ModalSize = "small" | "medium" | "large"

// Written out in full so Tailwind can find them. Figma's widths are 480, 640 and 1120px.
const widthClass: Record<ModalSize, string> = {
  small: "w-[480px]",
  medium: "w-[640px]",
  large: "w-[1120px]",
}

type ModalConfirm = {
  /** What the button does: "Save", "Archive", "Delete". Not "Confirm" or "OK". */
  label: string
  /** Runs when the button is chosen. It does not close the modal: set `open` to false when the work is done. */
  onClick?: () => void
  /** Shows the button's spinner while the work runs. */
  loading?: boolean
  disabled?: boolean
}

type ModalCancel = {
  /** Defaults to "Cancel" ("Dismiss" on a passive modal). */
  label?: string
  /** Runs before the modal closes. */
  onClick?: () => void
}

type ModalVariant =
  | {
      /** Confirms information or an earlier action. Small only, text only, no Close icon. The default. */
      variant?: "confirmation"
      size?: "small"
      /** Swaps the primary button for a destructive one, for an action that cannot be undone. */
      destructive?: boolean
      confirm?: ModalConfirm
    }
  | {
      /** Collects information with form components. Has a Close icon. */
      variant: "transaction"
      size?: ModalSize
      destructive?: boolean
      confirm?: ModalConfirm
    }
  | {
      /** Read-only information. Has a Close icon and one Dismiss action. */
      variant: "passive"
      size?: ModalSize
      destructive?: never
      confirm?: never
    }

type ModalProps = Pick<DialogPrimitive.Root.Props, "open" | "defaultOpen" | "onOpenChange"> &
  ModalVariant & {
    /** The headline. For a confirmation: the action and the object, "Archive case 4821", nothing more. */
    title: string
    /** The body. It scrolls when it is taller than the screen; the header and footer stay put. */
    children?: React.ReactNode
    /** The secondary button, which closes the modal. `false` removes it. */
    cancel?: ModalCancel | false
    /** Tertiary buttons at the left of the footer, apart from the Cancel and confirm group (Clone, Reset). */
    leftActions?: React.ReactNode
    /** A link at the left of the footer, with Figma's help icon. */
    helpLink?: { label: string; href: string }
    /** A checkbox in a row above the footer buttons, fixed while the body scrolls. */
    acknowledgement?: { label: React.ReactNode; checked: boolean; onCheckedChange: (checked: boolean) => void }
    /** Shows a Back link above the headline, for a modal that replaces the first one. Back is not Cancel or Close. */
    onBack?: () => void
    backLabel?: string
    /** The Close icon's accessible name. */
    closeLabel?: string
    /** Applied to the modal's panel. */
    className?: string
  }

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary"

/**
 * A panel that interrupts the page to ask for a decision, some input or an acknowledgement, with the page behind it
 * inert. Esc, a click on the scrim and the Close icon close it. To stack a Small modal over a Medium or Large one,
 * render it inside the first modal's children. Use it sparingly: for anything else use a banner, a toast, an inline
 * message or a flyout.
 */
function Modal({
  variant = "confirmation",
  size = "small",
  title,
  children,
  open,
  defaultOpen,
  onOpenChange,
  confirm,
  cancel,
  destructive,
  leftActions,
  helpLink,
  acknowledgement,
  onBack,
  backLabel = "Back",
  closeLabel = "Close",
  className,
}: ModalProps) {
  const showClose = variant !== "confirmation"
  const cancelOptions = cancel === false ? null : (cancel ?? {})

  // The footer gets a divider while the body scrolls, as Figma's `State=Scrolled` footer does.
  const [body, setBody] = React.useState<HTMLDivElement | null>(null)
  const [scrolls, setScrolls] = React.useState(false)
  React.useEffect(() => {
    if (!body) return
    const update = () => setScrolls(body.scrollHeight > body.clientHeight)
    update()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(update)
    observer.observe(body)
    return () => observer.disconnect()
  }, [body])

  const close = showClose ? (
    <DialogPrimitive.Close render={<Button variant="icon" aria-label={closeLabel} />}>
      <X />
    </DialogPrimitive.Close>
  ) : null

  const headline = (
    <DialogPrimitive.Title
      className="min-w-0 flex-1 truncate text-title-medium font-semibold text-on-surface"
      // The docs ask for the full name in a tooltip when it is cut off. Our Tooltip needs a focusable element, so this
      // is the browser's own, set only while the text is truncated. Screen readers always read the whole title.
      onMouseEnter={(event) => {
        const el = event.currentTarget
        el.title = el.scrollWidth > el.clientWidth ? title : ""
      }}
    >
      {title}
    </DialogPrimitive.Title>
  )

  return (
    <DialogPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        {/* Base UI leaves out the backdrop of a nested modal, so the one behind it stays visible. */}
        <DialogPrimitive.Backdrop
          className={cn(
            // Figma has no scrim opacity: `color/scrim` at 32% is luna-ui's own.
            "fixed inset-0 z-40 bg-scrim/32 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none",
            "supports-[-webkit-touch-callout:none]:absolute",
          )}
        />
        <DialogPrimitive.Viewport className="fixed inset-0 z-40 flex items-center justify-center p-medium">
          <DialogPrimitive.Popup
            data-slot="modal"
            data-variant={variant}
            data-size={size}
            className={cn(
              "relative flex max-h-full min-h-0 max-w-full flex-col rounded-md border border-outline-variant bg-surface-container-lowest text-on-surface outline-none",
              widthClass[size],
              // Figma's drop shadow (0 2px 8px at 10%), which has no token.
              "shadow-[0_2px_8px_rgb(0_0_0/0.1)]",
              // luna-ui's own: a short fade and scale, and a dim over a modal that has another stacked on it.
              "transition-[scale,opacity] duration-150 ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none",
              "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:bg-scrim/16 after:opacity-0 after:transition-opacity after:duration-150 data-nested-dialog-open:after:opacity-100 motion-reduce:after:transition-none",
              className,
            )}
          >
            <header className="shrink-0 border-b border-outline-variant">
              {onBack ? (
                <>
                  {/* Back is above the headline at the left, the Close icon on the same line at the right. */}
                  <div className="flex items-center justify-between px-large pt-medium">
                    <button
                      type="button"
                      onClick={onBack}
                      className={cn(
                        "-ml-xxsmall inline-flex items-center rounded-xs pr-xxsmall text-label-large text-text-link",
                        focusRing,
                      )}
                    >
                      <ChevronLeft aria-hidden className="size-5" />
                      {backLabel}
                    </button>
                    {close}
                  </div>
                  <div className="flex items-center gap-small px-large pt-xsmall pb-medium">{headline}</div>
                </>
              ) : (
                <div className="flex items-center gap-small px-large py-medium">
                  {headline}
                  {close}
                </div>
              )}
            </header>

            <div
              ref={setBody}
              // A scrolling region with nothing focusable in it still has to be reachable by keyboard.
              tabIndex={scrolls ? 0 : undefined}
              data-slot="modal-body"
              className={cn(
                "min-h-0 flex-1 overflow-y-auto overscroll-contain p-large text-body-medium text-on-surface-variant",
                "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary",
              )}
            >
              {/* The text of a confirmation or passive modal describes it; a form would make a noisy description. */}
              {variant === "transaction" ? (
                children
              ) : (
                <DialogPrimitive.Description render={<div />}>{children}</DialogPrimitive.Description>
              )}
            </div>

            {acknowledgement && (
              <div data-slot="modal-acknowledgement" className="shrink-0 px-large">
                <Checkbox
                  label={acknowledgement.label}
                  checked={acknowledgement.checked}
                  onCheckedChange={acknowledgement.onCheckedChange}
                />
              </div>
            )}

            <footer
              data-slot="modal-footer"
              className={cn(
                "flex shrink-0 flex-wrap items-center gap-medium px-large pt-medium pb-large",
                scrolls && "border-t border-outline-variant",
              )}
            >
              {helpLink && (
                <a
                  href={helpLink.href}
                  className={cn(
                    "inline-flex items-center gap-xsmall rounded-xs text-label-large text-primary",
                    focusRing,
                  )}
                >
                  <CircleHelp aria-hidden className="size-6" />
                  {helpLink.label}
                </a>
              )}
              {leftActions && (
                <div className="flex items-center gap-xsmall">
                  {leftActions}
                  <span aria-hidden className="h-6 w-px bg-outline-variant" />
                </div>
              )}
              <div className="ml-auto flex items-center gap-medium">
                {cancelOptions && (
                  <DialogPrimitive.Close render={<Button variant="secondary" onClick={cancelOptions.onClick} />}>
                    {cancelOptions.label ?? (variant === "passive" ? "Dismiss" : "Cancel")}
                  </DialogPrimitive.Close>
                )}
                {confirm && (
                  <Button
                    variant={destructive ? "destructive" : "primary"}
                    onClick={confirm.onClick}
                    loading={confirm.loading}
                    disabled={confirm.disabled}
                  >
                    {confirm.label}
                  </Button>
                )}
              </div>
            </footer>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

export { Modal }
export type { ModalProps, ModalSize, ModalConfirm, ModalCancel }
