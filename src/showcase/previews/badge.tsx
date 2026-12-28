import { Badge } from "@/components/ui/badge"

const semantic = ["informative", "neutral", "caution", "positive", "error"] as const
const featurePreview = ["preview", "private-preview", "beta", "debug"] as const
const sizes = ["default", "small", "extra-small"] as const

const label = (variant: string) => variant.replace("-", " ")

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-label-large text-on-surface-variant">{title}</h3>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  )
}

export function BadgePreview() {
  return (
    <div className="space-y-6">
      <Row title="Semantic">
        {semantic.map((variant) => (
          <Badge key={variant} variant={variant}>
            {label(variant)}
          </Badge>
        ))}
      </Row>
      <Row title="Feature preview">
        {featurePreview.map((variant) => (
          <Badge key={variant} variant={variant}>
            {label(variant)}
          </Badge>
        ))}
      </Row>
      {sizes.map((size) => (
        <Row key={size} title={`Size: ${size}`}>
          {[...semantic, ...featurePreview].map((variant) => (
            <Badge key={variant} variant={variant} size={size}>
              {label(variant)}
            </Badge>
          ))}
        </Row>
      ))}
    </div>
  )
}
