import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// Covers Figma's Badge_Semantic and Badges-Feature Preview sets, which share one
// anatomy: a 1px-bordered box with a 10% tinted fill and an uppercase label.
const badgeVariants = cva(
  "inline-flex shrink-0 items-center gap-xxsmall rounded-xs border font-semibold whitespace-nowrap uppercase [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        informative: "border-info-stroke bg-info-container text-on-info-container",
        neutral: "border-badge-neutral-border bg-badge-neutral-container text-badge-neutral-on-container",
        caution: "border-caution-stroke bg-caution-container text-on-caution-container",
        positive: "border-positive-stroke bg-positive-container text-on-positive-container",
        error: "border-error-stroke bg-error-container text-on-error-container",
        preview: "border-preview-stroke bg-preview-container text-on-preview-container",
        "private-preview":
          "border-private-preview-stroke bg-private-preview-container text-on-private-preview-container",
        beta: "border-beta-stroke bg-beta-container text-on-beta-container",
        debug: "border-debug-stroke bg-debug-container text-on-debug-container",
      },
      // Label type is Figma's node values; Luna's type scale has no matching style.
      size: {
        default: "h-[26px] px-xsmall text-[12px] leading-4",
        small: "h-[18px] px-xxsmall text-[10px] leading-[14px]",
        "extra-small": "h-4 px-xxsmall text-[10px] leading-[14px] tracking-[0.5px]",
      },
    },
    defaultVariants: {
      variant: "neutral",
      size: "default",
    },
  },
)

type BadgeProps = React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>

/** A read-only label. For anything clickable, use a Button. */
function Badge({ className, variant = "neutral", size = "default", ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      data-variant={variant}
      data-size={size}
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
export type { BadgeProps }
