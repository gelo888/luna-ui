import { describe, expect, it } from "vitest"

import { cn } from "./utils"

describe("cn", () => {
  it("keeps a Luna type style and a text color together, in either order", () => {
    expect(cn("text-label-large", "text-on-surface")).toBe("text-label-large text-on-surface")
    expect(cn("text-on-surface", "text-label-large")).toBe("text-on-surface text-label-large")
  })

  it("lets a later type style replace an earlier one", () => {
    expect(cn("text-label-large font-semibold", "text-body-medium")).toBe("font-semibold text-body-medium")
    expect(cn("text-label-large", "text-sm")).toBe("text-sm")
  })

  it("still lets a later text color replace an earlier one", () => {
    expect(cn("text-primary", "text-on-surface")).toBe("text-on-surface")
  })
})
