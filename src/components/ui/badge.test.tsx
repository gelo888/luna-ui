import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Badge } from "./badge"

describe("Badge", () => {
  it("renders a neutral, default-size label by default", () => {
    render(<Badge>Beta</Badge>)
    const badge = screen.getByText("Beta")
    expect(badge).toHaveAttribute("data-variant", "neutral")
    expect(badge).toHaveAttribute("data-size", "default")
  })

  it("is read-only: a plain element with no interactive role", () => {
    render(<Badge>Beta</Badge>)
    expect(screen.getByText("Beta").tagName).toBe("SPAN")
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })

  it("keeps the text as written, so assistive tech reads it normally", () => {
    render(<Badge>Private preview</Badge>)
    expect(screen.getByText("Private preview")).toBeInTheDocument()
  })

  it.each([
    "informative",
    "neutral",
    "caution",
    "positive",
    "error",
    "preview",
    "private-preview",
    "beta",
    "debug",
  ] as const)("supports the %s variant", (variant) => {
    render(<Badge variant={variant}>Label</Badge>)
    expect(screen.getByText("Label")).toHaveAttribute("data-variant", variant)
  })

  it.each(["default", "small", "extra-small"] as const)("supports the %s size", (size) => {
    render(<Badge size={size}>Label</Badge>)
    expect(screen.getByText("Label")).toHaveAttribute("data-size", size)
  })

  it("merges a custom className and passes other props through", () => {
    render(
      <Badge className="ml-2" title="Feature status">
        Beta
      </Badge>,
    )
    const badge = screen.getByText("Beta")
    expect(badge).toHaveClass("ml-2")
    expect(badge).toHaveAttribute("title", "Feature status")
  })
})
