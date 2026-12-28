import { afterEach, describe, expect, it, vi } from "vitest"

import { applyMode } from "./mode"

function stubSystemDark(matches: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches }))
}

describe("applyMode", () => {
  afterEach(() => {
    document.documentElement.classList.remove("dark")
    vi.unstubAllGlobals()
  })

  it("follows the OS setting for the system preference", () => {
    stubSystemDark(true)
    applyMode("system")
    expect(document.documentElement).toHaveClass("dark")

    stubSystemDark(false)
    applyMode("system")
    expect(document.documentElement).not.toHaveClass("dark")
  })

  it("lets an explicit preference override the OS setting", () => {
    stubSystemDark(true)
    applyMode("light")
    expect(document.documentElement).not.toHaveClass("dark")

    stubSystemDark(false)
    applyMode("dark")
    expect(document.documentElement).toHaveClass("dark")
  })
})
