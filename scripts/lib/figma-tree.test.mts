import { describe, expect, it } from "vitest"

import { indexFigma, parseVariantName, visibilityOf } from "./figma-tree.mts"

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

describe("indexFigma", () => {
  it("names a variant's property ids after the set's property", () => {
    const set = { guid: { sessionID: 1, localID: 1 }, componentPropDefs: [{ id: { sessionID: 1, localID: 6 }, name: "Label", type: "BOOL" }] }
    const variant = {
      guid: { sessionID: 1, localID: 2 },
      componentPropDefs: [{ id: { sessionID: 1, localID: 0 }, parentPropDefId: { sessionID: 1, localID: 6 } }],
    }
    const ix = indexFigma([set, variant] as never)
    expect(ix.propNames.get("1:0")).toBe("Label")
    expect(ix.propNames.get("1:6")).toBe("Label")
  })
})
