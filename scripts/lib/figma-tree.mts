/* eslint-disable @typescript-eslint/no-explicit-any -- Figma's node schema is large and untyped here. */

// Navigates the decoded Figma node tree: finds pages and component sets, resolves
// a variant's "effective" tree (instances expanded, overrides applied), and
// describes nodes in a compact, token-aware form.

import type { FigNode } from "./fig.mts"
import { indexVariables, key, toHex, type Guid, type Variable } from "./variables.mts"

export type Node = any
export type FigmaIndex = ReturnType<typeof indexFigma>

const keyOf = (g: Guid) => key(g)
const nodeKey = (n: Node) => keyOf(n.guid)

export function indexFigma(nodes: FigNode[]) {
  const byGuid = new Map<string, Node>(nodes.map((n: Node) => [nodeKey(n), n]))
  const children = new Map<string, Node[]>()
  for (const n of nodes as Node[]) {
    const parent = n.parentIndex?.guid
    if (!parent) continue
    const k = keyOf(parent)
    children.set(k, [...(children.get(k) ?? []), n])
  }
  for (const list of children.values()) {
    list.sort((a, b) => (a.parentIndex.position < b.parentIndex.position ? -1 : a.parentIndex.position > b.parentIndex.position ? 1 : 0))
  }

  // Component property definitions (visibility toggles, text and swap props) by id.
  // A variant's own defs have no name; they point at the set's def through `parentPropDefId`.
  const propNames = new Map<string, string>()
  for (const n of nodes as Node[]) {
    for (const def of n.componentPropDefs ?? []) if (def.id && def.name) propNames.set(keyOf(def.id), def.name)
  }
  for (const n of nodes as Node[]) {
    for (const def of n.componentPropDefs ?? []) {
      const parent = def.parentPropDefId ? propNames.get(keyOf(def.parentPropDefId)) : undefined
      if (def.id && parent) propNames.set(keyOf(def.id), parent)
    }
  }

  return { nodes: nodes as Node[], byGuid, children, propNames, vars: indexVariables(nodes) }
}

export const kids = (ix: FigmaIndex, n: Node): Node[] => ix.children.get(nodeKey(n)) ?? []

// --- pages and components ---------------------------------------------------

const cleanName = (name: string) => name.replace(/^[\s↳]+/, "").trim()

export function listPages(ix: FigmaIndex): Node[] {
  return ix.nodes.filter((n) => n.type === "CANVAS" && !n.internalOnly)
}

/** Finds a page by node id (`60811-53419` or `60811:53419`) or by name (case-insensitive, ignoring "↳"). */
export function findPage(ix: FigmaIndex, query: string): Node | undefined {
  const id = query.replace("-", ":")
  const byId = ix.byGuid.get(id)
  if (byId?.type === "CANVAS") return byId
  const wanted = cleanName(query).toLowerCase()
  const pages = listPages(ix)
  return (
    pages.find((p) => cleanName(p.name).toLowerCase() === wanted) ??
    pages.find((p) => cleanName(p.name).toLowerCase().startsWith(wanted))
  )
}

export type ComponentSet = {
  name: string
  node: Node
  variants: Node[]
  /** `public` = `L2-`, `internal` = `_`, `hidden` = `.`/`._`. */
  visibility: "public" | "internal" | "hidden"
}

export function visibilityOf(name: string): ComponentSet["visibility"] {
  if (name.startsWith("L2-")) return "public"
  if (name.startsWith("_")) return "internal"
  if (name.startsWith(".")) return "hidden"
  return "internal"
}

/** Component sets (and loose single components) anywhere on a page. */
export function collectComponents(ix: FigmaIndex, page: Node): ComponentSet[] {
  const found: ComponentSet[] = []
  const walk = (n: Node) => {
    for (const c of kids(ix, n)) {
      if (c.type === "FRAME" && c.isStateGroup) {
        const variants = kids(ix, c).filter((v) => v.type === "SYMBOL")
        if (variants.length) found.push({ name: c.name, node: c, variants, visibility: visibilityOf(c.name) })
      } else if (c.type === "SYMBOL") {
        found.push({ name: c.name, node: c, variants: [c], visibility: visibilityOf(c.name) })
      } else if (c.type !== "INSTANCE" && c.type !== "TEXT") {
        walk(c)
      }
    }
  }
  walk(page)
  return found
}

/** `Size=Default, State=Hover` -> `{ Size: "Default", State: "Hover" }`. */
export function parseVariantName(name: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const part of name.split(/,\s*(?=[^,=]+=)/)) {
    const i = part.indexOf("=")
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim()
  }
  return out
}

// --- effective trees (instances expanded, overrides applied) ----------------

type Overrides = Map<string, Node[]>
export type Entry = { depth: number; key: string; props: Node; symbol?: string }

const pathKey = (path: string[]) => path.join(">")

const merged = (base: Node, overrides: Node[]): Node => {
  const props = { ...base }
  for (const o of overrides) for (const [k, v] of Object.entries(o)) if (k !== "guidPath") props[k] = v
  return props
}

function overridesOf(instance: Node, prefix: string[]): Overrides {
  const map: Overrides = new Map()
  for (const o of instance.symbolData?.symbolOverrides ?? []) {
    const path = pathKey([...prefix, ...o.guidPath.guids.map(keyOf)])
    map.set(path, [...(map.get(path) ?? []), o])
  }
  return map
}

const MAX_DEPTH = 14

/**
 * The tree a designer sees for one variant: nested instances are replaced by
 * their component's children, with every override applied.
 */
export function effectiveTree(ix: FigmaIndex, variant: Node): Entry[] {
  const out: Entry[] = []

  const visit = (node: Node, ov: Overrides, prefix: string[], depth: number, isRoot: boolean, parentKey: string, seen: Map<string, number>) => {
    const path = isRoot ? prefix : [...prefix, nodeKey(node)]
    const props = merged(node, ov.get(pathKey(path)) ?? [])
    const count = seen.get(props.name ?? "") ?? 0
    seen.set(props.name ?? "", count + 1)
    const displayKey = isRoot ? "root" : `${parentKey}/${props.name}#${count}`
    const entry: Entry = { depth, key: displayKey, props }
    out.push(entry)

    // A node hidden inside the variant but switched by a boolean property (Label, Icon...) is
    // part of the design: instances show it by default. Only nodes with no toggle stay collapsed.
    const toggled = (props.componentPropRefs ?? []).some((r: Node) => r.componentPropNodeField === "VISIBLE")
    if ((props.visible === false && !toggled) || depth >= MAX_DEPTH) return

    const childSeen = new Map<string, number>()
    if (node.type === "INSTANCE") {
      const symbolId = props.overriddenSymbolID ?? node.symbolData?.symbolID
      const symbol = symbolId ? ix.byGuid.get(keyOf(symbolId)) : undefined
      entry.symbol = symbol?.name
      if (symbol) {
        const combined: Overrides = overridesOf(node, path)
        const own = pathKey(path)
        for (const [k, v] of ov) {
          if (k.length > own.length && k.startsWith(own)) combined.set(k, [...(combined.get(k) ?? []), ...v])
        }
        if (props.name === "Menu") return // nested menus are huge and not part of the control
        for (const c of kids(ix, symbol)) visit(c, combined, path, depth + 1, false, displayKey, childSeen)
        return
      }
    }
    for (const c of kids(ix, node)) visit(c, ov, prefix, depth + 1, false, displayKey, childSeen)
  }

  visit(variant, new Map(), [], 0, true, "", new Map())
  return out
}

// --- describing nodes -------------------------------------------------------

const fmt = (n: number) => String(Math.round(n * 100) / 100)

const FIELD_ABBREVIATIONS: Record<string, string> = {
  STACK_SPACING: "gap",
  STACK_PADDING_LEFT: "padL",
  STACK_PADDING_RIGHT: "padR",
  STACK_PADDING_TOP: "padT",
  STACK_PADDING_BOTTOM: "padB",
  RECTANGLE_TOP_LEFT_CORNER_RADIUS: "radTL",
  RECTANGLE_TOP_RIGHT_CORNER_RADIUS: "radTR",
  RECTANGLE_BOTTOM_LEFT_CORNER_RADIUS: "radBL",
  RECTANGLE_BOTTOM_RIGHT_CORNER_RADIUS: "radBR",
}

export type TokenUse = Set<string> // variable guid keys

export function describer(ix: FigmaIndex, used: TokenUse) {
  const variableName = (guid: Guid): string => {
    const v = ix.vars.variableByGuid.get(keyOf(guid))
    used.add(keyOf(guid))
    return v ? v.name : `EXT:${keyOf(guid)}`
  }
  const aliasName = (data: Node): string | undefined => {
    const alias = data?.value?.alias
    return alias ? variableName(alias.guid) : undefined
  }

  const paints = (list: Node[] | undefined): string[] =>
    (list ?? []).map((p) => {
      if (p.visible === false) return `(hidden ${p.type})`
      if (p.type.startsWith("GRADIENT") && p.stops?.length) {
        const stops = p.stops.map((s: Node) => `${toHex(s.color)}@${fmt(s.position * 100)}%`).join(", ")
        return `${p.type}(${stops})`
      }
      if (p.type !== "SOLID") return p.type
      // A bound paint's own opacity is a cached copy of the token's alpha, so it is not shown.
      const bound = p.colorVar ? aliasName(p.colorVar) : undefined
      return bound ? `VAR[${bound}]` : `${toHex({ ...p.color, a: p.color.a * (p.opacity ?? 1) })} (unbound)`
    })

  const boundFields = (p: Node): Record<string, string> => {
    const out: Record<string, string> = {}
    for (const map of [p.variableConsumptionMap, p.parameterConsumptionMap]) {
      for (const e of map?.entries ?? []) {
        const name = e.variableData ? aliasName(e.variableData) : undefined
        if (name) out[FIELD_ABBREVIATIONS[e.variableField] ?? e.variableField] = name
      }
    }
    return out
  }

  const styleNode = (p: Node, field: string): Node | undefined => {
    const id = p[field]?.guid
    return id ? ix.byGuid.get(keyOf(id)) : undefined
  }

  /** What a text style says, preferring its bound variables over stored numbers. */
  const styleText = (style: Node) => {
    const bound = boundFields(style)
    const number = (variable: string | undefined, fallback: unknown) => {
      if (variable) {
        const v = [...ix.vars.variableByGuid.values()].find((x) => x.name === variable && !x.isSoftDeleted)
        if (v) return parseFloat(valueOf(ix, v, "light"))
      }
      return typeof fallback === "number" ? fallback : (fallback as Node)?.value
    }
    return {
      size: number(bound.FONT_SIZE, style.fontSize),
      lineHeight: number(bound.LINE_HEIGHT, style.lineHeight),
      tracking: number(bound.LETTER_SPACING, style.letterSpacing),
      weight: style.fontName?.style,
      family: style.fontName?.family,
    }
  }

  return function describe(entry: Entry): string {
    const p = entry.props
    // The root's name is the variant's own name, which would make every variant look different.
    const d: string[] = [entry.key === "root" ? `[${p.type}]` : `[${p.type}] '${p.name}'`]
    if (entry.symbol) d.push(`<${entry.symbol}>`)
    if (p.visible === false) d.push("HIDDEN")
    if (p.opacity !== undefined && p.opacity !== 1) d.push(`opacity=${fmt(p.opacity)}`)
    if (p.size) d.push(`size=${fmt(p.size.x)}x${fmt(p.size.y)}`)
    if (p.stackMode) {
      const pad = (side: string, alt: string) => p[`stackPadding${side}`] ?? p[alt] ?? 0
      d.push(
        `${p.stackMode} gap=${p.stackSpacing ?? 0} pad(L${pad("Left", "stackHorizontalPadding")} R${pad("Right", "stackHorizontalPadding")} T${pad("Top", "stackVerticalPadding")} B${pad("Bottom", "stackVerticalPadding")}) align=${p.stackPrimaryAlignItems ?? "MIN"}/${p.stackCounterAlignItems ?? "MIN"} sizing=${p.stackPrimarySizing ?? "FIXED"}/${p.stackCounterSizing ?? "FIXED"}`,
      )
    }
    if (p.stackPositioning === "ABSOLUTE") d.push("ABSOLUTE")
    const corners = ["TopLeft", "TopRight", "BottomLeft", "BottomRight"].map((c) => p[`rectangle${c}CornerRadius`] ?? p.cornerRadius)
    if (corners.every((c) => c === corners[0])) {
      if (corners[0]) d.push(`radius=${fmt(corners[0])}`)
    } else d.push(`radii=${corners.map((c) => (c === undefined ? "-" : fmt(c))).join("/")}`)
    const fills = paints(p.fillPaints)
    if (fills.length) d.push(`fill=${fills.join(" + ")}`)
    const strokes = paints(p.strokePaints)
    if (strokes.length && p.strokeWeight) d.push(`stroke=${strokes.join(" + ")} w=${fmt(p.strokeWeight)} ${String(p.strokeAlign ?? "").toLowerCase()}`)
    if (strokes.length && p.borderStrokeWeightsIndependent) {
      const side = (name: string) => fmt(p[`border${name}Weight`] ?? 0)
      d.push(`sides(T${side("Top")} R${side("Right")} B${side("Bottom")} L${side("Left")})`)
    }
    for (const e of p.effects ?? []) {
      if (e.visible === false) continue
      d.push(`effect=${e.type} off=${e.offset ? `${e.offset.x},${e.offset.y}` : "-"} blur=${e.radius ?? "-"} spread=${e.spread ?? 0} ${e.color ? toHex(e.color) : ""}`)
    }

    if (p.type === "TEXT") {
      const node = {
        family: p.fontName?.family,
        weight: p.fontName?.style,
        size: p.fontSize,
        lineHeight: p.lineHeight?.value,
        tracking: p.letterSpacing?.value,
      }
      const style = styleNode(p, "styleIdForText")
      d.push(`text=${JSON.stringify(p.textData?.characters ?? "")}`)
      if (style) {
        const s = styleText(style)
        d.push(`style='${style.name}' = ${s.family} ${s.weight} ${fmt(s.size)}/${fmt(s.lineHeight)} ls${fmt(s.tracking ?? 0)}`)
        const differs: string[] = []
        if (node.size !== undefined && Math.abs(node.size - s.size) > 0.01) differs.push(`size ${fmt(node.size)}`)
        if (node.lineHeight !== undefined && Math.abs(node.lineHeight - s.lineHeight) > 0.01) differs.push(`lh ${fmt(node.lineHeight)}`)
        if (node.tracking !== undefined && Math.abs(node.tracking - (s.tracking ?? 0)) > 0.01) differs.push(`ls ${fmt(node.tracking)}`)
        if (node.weight && s.weight && node.weight !== s.weight) differs.push(`weight ${node.weight}`)
        if (differs.length) d.push(`⚠ node stores ${differs.join(", ")} (stale: trust the style)`)
      } else {
        d.push(`font=${node.family} ${node.weight} ${fmt(node.size ?? 0)}/${fmt(node.lineHeight ?? 0)} ls${fmt(node.tracking ?? 0)} (no text style)`)
      }
    }

    const bound = boundFields(p)
    for (const k of Object.keys(bound)) if (k.startsWith("FONT") || k === "LETTER_SPACING" || k === "LINE_HEIGHT") delete bound[k]
    // Collapse groups that are bound to the same token: all four corners, or both sides of an axis.
    const same = (names: string[], to: string) => {
      const values = names.map((n) => bound[n])
      if (values.every((v) => v !== undefined && v === values[0])) {
        for (const n of names) delete bound[n]
        bound[to] = values[0]
      }
    }
    same(["radTL", "radTR", "radBL", "radBR"], "radius")
    same(["padL", "padR"], "padX")
    same(["padT", "padB"], "padY")
    if (Object.keys(bound).length) d.push(`vars{${Object.entries(bound).map(([k, v]) => `${k}=${v}`).join(", ")}}`)

    const refs = (p.componentPropRefs ?? []).map((r: Node) => `${r.componentPropNodeField}→${(r.defID && ix.propNames.get(keyOf(r.defID))) ?? "?"}`)
    if (refs.length) d.push(`props{${refs.join(", ")}}`)
    return d.join("; ")
  }
}

// --- token values -----------------------------------------------------------

/** A variable's value in `light`/`dark`, or its only value, as CSS-ready text. */
export function valueOf(ix: FigmaIndex, v: Variable, mode: "light" | "dark"): string {
  const set = v.variableSetID.guid ? ix.vars.setByGuid.get(keyOf(v.variableSetID.guid)) : undefined
  if (!set) return "(external)"
  const wanted = set.variableSetModes.find((m) => m.name.toLowerCase() === mode) ?? set.variableSetModes[0]
  try {
    return ix.vars.literal(v, wanted.id)
  } catch {
    return "(unresolved)"
  }
}

export function aliasTarget(ix: FigmaIndex, v: Variable): string | undefined {
  const entry = v.variableDataValues.entries[0]
  const alias = entry?.variableData.dataType === "ALIAS" ? entry.variableData.value.alias : undefined
  return alias ? ix.vars.variableByGuid.get(keyOf(alias.guid))?.name : undefined
}
