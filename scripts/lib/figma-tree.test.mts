import { describe, expect, it } from "vitest"

import { parseVariantName, visibilityOf } from "./figma-tree.mts"

describe("parseVariantName", () => {
  it("splits a variant name into its properties", () => {
    expect(parseVariantName("Size=Default, State=Hover, Icon=False")).toEqual({
      Size: "Default",
      State: "Hover",
      Icon: "False",
    })
  })

  it("keeps values that contain spaces", () => {
    expect(parseVariantName("Type=Private Preview, Size=Extra small")).toEqual({
      Type: "Private Preview",
      Size: "Extra small",
    })
  })

  it("returns nothing for a name that is not a variant", () => {
    expect(parseVariantName("L2-Text-Input")).toEqual({})
  })
})

describe("visibilityOf", () => {
  it.each([
    ["L2-Button_Primary", "public"],
    ["_Field", "internal"],
    ["._check_box", "hidden"],
    [".legend", "hidden"],
    ["Frame template", "internal"],
  ] as const)("treats %s as %s", (name, expected) => {
    expect(visibilityOf(name)).toBe(expected)
  })
})
