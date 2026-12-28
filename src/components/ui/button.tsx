import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva } from "class-variance-authority"
import { ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"

// Primary and Secondary: Hover and Pressed are a translucent overlay layered over the
// base fill, so the overlay token is painted as a gradient image on top of
// `background-color`. Class names are written out in full so Tailwind can find them.
const buttonVariants = cva(
  [
    "group/button relative inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap select-none",
    "text-label-large",
    // Luna's focus ring: 2px, `color/primary`, 2px outside the button.
    "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary",
    "data-disabled:cursor-not-allowed data-loading:cursor-progress",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary: [
          "bg-primary text-on-primary",
          "hover:not-data-disabled:bg-[linear-gradient(var(--color-primary-hover),var(--color-primary-hover))]",
          "active:not-data-disabled:bg-[linear-gradient(var(--color-primary-pressed),var(--color-primary-pressed))]",
          "data-disabled:bg-primary-disabled data-disabled:text-text-disabled data-loading:bg-primary-disabled",
        ],
        secondary: [
          "bg-secondary-container text-primary",
          "hover:not-data-disabled:bg-[linear-gradient(var(--color-secondary-hover),var(--color-secondary-hover))]",
          "active:not-data-disabled:bg-[linear-gradient(var(--color-secondary-pressed),var(--color-secondary-pressed))]",
          "data-disabled:bg-secondary-disabled data-disabled:text-text-disabled",
        ],
        tertiary: [
          "bg-transparent text-primary",
          "hover:not-data-disabled:bg-tertiary-hover",
          "active:not-data-disabled:bg-tertiary-pressed",
          "data-disabled:text-text-disabled",
        ],
        destructive: [
          "bg-destructive-default text-on-destructive-container",
          "hover:not-data-disabled:bg-destructive-hover",
          "active:not-data-disabled:bg-destructive-pressed",
          "data-disabled:bg-primary-disabled data-disabled:text-text-disabled data-loading:bg-primary-disabled",
        ],
        icon: [
          "bg-transparent text-primary focus-visible:outline-offset-0",
          "hover:not-data-disabled:bg-surface-overlay-neutral-10",
          "active:not-data-disabled:bg-surface-overlay-neutral-20",
          "data-disabled:text-text-disabled",
          // The Luna docs ask for a 40px hit target around the 32px glyph button.
          "before:absolute before:-inset-1 before:content-['']",
        ],
      },
      size: {
        default: "",
        small: "",
      },
      dropdown: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      // Text buttons: fixed height, 12px side padding (8px after a dropdown chevron).
      { variant: ["primary", "secondary", "destructive"], size: "default", className: "h-8 rounded-sm pl-3 pr-3" },
      { variant: ["primary", "secondary", "destructive"], size: "small", className: "h-6 rounded-sm pl-3 pr-3" },
      { variant: ["primary", "secondary", "destructive"], dropdown: true, className: "pr-2" },
      // Tertiary has no container, so its padding is tighter.
      { variant: "tertiary", size: "default", className: "h-8 rounded-sm px-1" },
      { variant: "tertiary", size: "small", className: "h-6 rounded-sm px-1" },
      { variant: "tertiary", dropdown: true, className: "pr-1" },
      // Icon-only buttons are square; the glyph is 24px, or 16px when small.
      { variant: "icon", size: "default", className: "size-8 rounded-sm p-1 [&_svg:not([class*='size-'])]:size-6" },
      { variant: "icon", size: "small", className: "size-[30px] rounded-xs p-[7px] [&_svg:not([class*='size-'])]:size-4" },
      // Leading icons are 16px.
      { variant: ["primary", "secondary", "tertiary", "destructive"], className: "[&_svg:not([class*='size-'])]:size-4" },
    ],
    defaultVariants: {
      variant: "primary",
      size: "default",
      dropdown: false,
    },
  },
)

type ButtonVariant = "primary" | "secondary" | "tertiary" | "destructive" | "icon"

type ButtonOwnProps = {
  /** Visual style. Defaults to `primary`. */
  variant?: ButtonVariant
  /** `default` is 32px high, `small` is 24px high (30px square for `icon`). */
  size?: "default" | "small"
  /** Adds a trailing chevron, for buttons that open a menu. Not used by `icon`. */
  dropdown?: boolean
}

// Figma only designs a Loading state for Primary and Destructive.
type ButtonProps = Omit<ButtonPrimitive.Props, "children"> &
  ButtonOwnProps &
  (
    | { variant?: "primary" | "destructive"; loading?: boolean }
    | { variant: "secondary" | "tertiary" | "icon"; loading?: never }
  ) & { children?: React.ReactNode }

function Spinner({ small }: { small: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth={3}
      className={cn("absolute animate-spin text-on-surface", small ? "size-4" : "size-6")}
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity={0.3} />
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeLinecap="round" />
    </svg>
  )
}

function Button({
  className,
  variant = "primary",
  size = "default",
  dropdown = false,
  loading = false,
  disabled,
  focusableWhenDisabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-loading={loading ? "" : undefined}
      aria-busy={loading || undefined}
      // A loading button stays focusable so keyboard focus is not lost mid-action.
      disabled={disabled || loading}
      focusableWhenDisabled={focusableWhenDisabled || loading}
      className={cn(buttonVariants({ variant, size, dropdown }), className)}
      {...props}
    >
      {/* Hidden, not removed, while loading, so the accessible name stays and the width does not change. */}
      <span className={cn("inline-flex items-center gap-1", loading && "opacity-0")}>
        {children}
        {dropdown && variant !== "icon" && (
          <ChevronDown data-slot="dropdown-indicator" aria-hidden className="size-[18px]" />
        )}
      </span>
      {loading && <Spinner small={size === "small"} />}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
export type { ButtonProps, ButtonVariant }
