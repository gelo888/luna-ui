import { describe, expect, it } from "vitest"

import { components, figmaPageUrl, getComponent } from "./registry"

describe("showcase registry", () => {
  it("lists the 12 components of the first slice, then the ones added later", () => {
    expect(components.map((c) => c.slug)).toEqual([
      "button",
      "badge",
      "checkbox",
      "radio",
      "switch",
      "input",
      "select",
      "tabs",
      "tooltip",
      "popover",
      "modal",
      "message",
      "card",
      "container",
      "menu",
      "search",
      "paginator",
      "chip",
      "table",
    ])
  })

  it("finds a component by slug", () => {
    expect(getComponent("button")?.figmaPage).toBe("Buttons")
    expect(getComponent("nope")).toBeUndefined()
  })
})

describe("figma links", () => {
  it("links each component to its Figma page by node id", () => {
    for (const c of components) {
      expect(figmaPageUrl(c)).toMatch(
        /^https:\/\/www\.figma\.com\/design\/tGL9da9isTC4I7ZJxCbVU6\/Luna-Fusion\?node-id=\d+-\d+$/,
      )
    }
  })
})
