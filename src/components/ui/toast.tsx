"use client"

import { Toast as ToastPrimitive } from "@base-ui/react/toast"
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

type ToastType = Extract<MessageState, "success" | "info" | "error">

/** Success and information toasts dismiss themselves after this long, as Figma's docs say. */
const AUTO_DISMISS_MS = 3000
const MAX_VISIBLE = 3

// Figma draws the toast on the page's own surface with the state's tint over it, and a `*/stroke` border.
// Class names are written out in full so Tailwind can find them.
const toastClass: Record<ToastType, string> = {
  success: "border-success-stroke bg-[linear-gradient(var(--color-success-container),var(--color-success-container))]",
  info: "border-info-stroke bg-[linear-gradient(var(--color-info-container),var(--color-info-container))]",
  error: "border-error-stroke bg-[linear-gradient(var(--color-error-container),var(--color-error-container))]",
}

const manager = ToastPrimitive.createToastManager()

type ToastOptions = {
  /** Supporting text under the title, for a detail the title cannot hold. It may hold a link. */
  description?: React.ReactNode
  /**
   * Adding a toast with the id of one that is showing updates it in place and restarts its timer. An error toast
   * with a text description gets an id from its text, so a failure that repeats shows one toast.
   */
  id?: string
}

type ToastActionOptions = ToastOptions & {
  /** One button after the text. Choosing it runs `onClick` and closes the toast. */
  action?: { label: string; onClick?: () => void }
  /** No timer: the toast stays until it is dismissed. For information the person needs to act on. */
  persistent?: boolean
}

function show(type: ToastType, title: string, options: ToastActionOptions = {}) {
  const { description, action, persistent, id } = options
  const repeatable = type === "error" && (description === undefined || typeof description === "string")
  const toastId: string = manager.add({
    id: id ?? (repeatable ? `error:${title}:${description ?? ""}` : undefined),
    type,
    title,
    description,
    // An error never dismisses itself, so a problem cannot be missed.
    timeout: type === "error" || persistent ? 0 : AUTO_DISMISS_MS,
    // High priority is announced at once (Base UI makes it an alert dialog); the others wait for a pause.
    priority: type === "error" ? "high" : "low",
    actionProps: action && {
      children: action.label,
      onClick: () => {
        action.onClick?.()
        manager.close(toastId)
      },
    },
  })
  return toastId
}

/**
 * Raises a toast from anywhere, even outside React. Mount `<Toaster />` once for them to appear in.
 * There is no caution toast (a caution that disappears may be missed): use a `Message`.
 */
const toast = {
  /** Confirms an outcome, in the past tense: "Settings saved". */
  success: (title: string, options?: ToastActionOptions) => show("success", title, options),
  /** Brief, non-urgent information. Persistent with an action, it can ask for something ("Update now"). */
  info: (title: string, options?: ToastActionOptions) => show("info", title, options),
  /** A failure that does not change the page. It stays until dismissed and has no action button. */
  error: (title: string, options?: ToastOptions) => show("error", title, options),
  /** Closes the toast with this id, or all of them. */
  dismiss: (id?: string) => manager.close(id),
}

type ToasterProps = {
  /** The accessible name of the region that holds the toasts. Defaults to "Notifications". */
  label?: string
  /** The accessible name of each toast's ✕. Defaults to "Dismiss". */
  dismissLabel?: string
}

function ToastList({ dismissLabel }: { dismissLabel: string }) {
  const { toasts } = ToastPrimitive.useToastManager()
  return toasts.map((item) => {
    const type = (item.type ?? "info") as ToastType
    return (
      <ToastPrimitive.Root
        key={item.id}
        toast={item}
        data-slot="toast"
        data-type={type}
        className={cn(
          "flex w-full items-start rounded-[6px] border bg-surface-container-lowest px-medium py-3.5 text-body-medium",
          // Figma draws no shadow, but a toast floats over the page, so it gets Menu's elevation.
          "shadow-[var(--effect-elevation-level-2-offset-x)_var(--effect-elevation-level-2-offset-y)_var(--effect-elevation-level-2-blur)_var(--effect-elevation-level-2-spread)_var(--color-effect-elevation-level-2-shadow)]",
          toastClass[type],
          // luna-ui's own: a short slide and fade in and out (off for reduced motion), and the swipe's offset.
          "[transform:translate(var(--toast-swipe-movement-x),var(--toast-swipe-movement-y))] transition-[opacity,translate] duration-200 ease-out data-ending-style:translate-y-3 data-ending-style:opacity-0 data-limited:hidden data-starting-style:translate-y-3 data-starting-style:opacity-0 data-swiping:transition-none motion-reduce:transition-none",
          "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary",
        )}
      >
        <ToastPrimitive.Content className="flex min-w-0 flex-1 items-start gap-2.5">
          <MessageIcon state={type} />
          <div className="flex min-w-0 flex-1 items-start gap-0.5">
            <div className="min-w-0 flex-1 space-y-0.5">
              <ToastPrimitive.Title className={cn("text-label-large font-semibold", messageTextClass[type])} />
              <ToastPrimitive.Description className="text-body-medium text-on-surface" />
            </div>
            <ToastPrimitive.Action className={messageButtonClass(type)} />
          </div>
          {/* Base UI hides the ✕ from assistive technology until its collapsed stack is expanded. Ours never collapses. */}
          <ToastPrimitive.Close aria-label={dismissLabel} aria-hidden={false} className={messageDismissClass}>
            <X aria-hidden className="size-3.5" />
          </ToastPrimitive.Close>
        </ToastPrimitive.Content>
      </ToastPrimitive.Root>
    )
  })
}

/**
 * Where toasts appear: bottom centre, 24px above the viewport edge, newest on top, three at most. Mount it once,
 * near the root of the app. The timers pause while the pointer or keyboard focus is on the toasts, and while the
 * window is not focused; Esc closes a focused toast; F6 jumps to them.
 */
function Toaster({ label = "Notifications", dismissLabel = "Dismiss" }: ToasterProps) {
  return (
    <ToastPrimitive.Provider toastManager={manager} limit={MAX_VISIBLE} timeout={AUTO_DISMISS_MS}>
      <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport
          aria-label={label}
          data-slot="toaster"
          className="fixed bottom-6 left-1/2 z-50 flex w-[480px] max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-col gap-xsmall outline-none"
        >
          <ToastList dismissLabel={dismissLabel} />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  )
}

export { Toaster, toast }
export type { ToasterProps, ToastOptions, ToastActionOptions }
