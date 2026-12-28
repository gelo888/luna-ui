// Generates src/styles/tokens.css from the Luna Figma file's variables.
//
//   pnpm tokens [--fig <path to .fig>] [--out <path to css>]
//
// Primitives become `--primitive-*` variables. Semantic tokens keep Luna's names
// (lowercased, `/` and spaces turned into `-`), with `light` as the base and the
// differing `dark` values under `.dark`. Never hand-edit the output.

import { mkdirSync, writeFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { parseArgs } from "node:util"
import { readFigMessage, type FigNode } from "./lib/fig.mts"

const { values: args } = parseArgs({
  options: {
    fig: { type: "string", default: "🌘 Luna Fusion.fig" },
    out: { type: "string", default: "src/styles/tokens.css" },
  },
})

// Semantic groups Luna still carries in Figma but luna-ui does not use:
// `radius/*` is an older scale superseded by `corner/*`.
const IGNORED_SEMANTIC_PREFIXES = ["radius/"]

// Semantic tokens whose names already match a Tailwind theme namespace, so
// utilities such as `bg-primary` and `p-medium` exist. They go in `@theme`;
// everything else is a plain custom property.
const THEME_NAMESPACES = ["color-", "spacing-"]

type Mode = "light" | "dark"
type Guid = { sessionID: number; localID: number }
type Rgba = { r: number; g: number; b: number; a: number }
type VariableData = {
  dataType: "ALIAS" | "COLOR" | "FLOAT" | "STRING" | "BOOLEAN"
  value: {
    alias?: { guid: Guid }
    colorValue?: Rgba
    floatValue?: number
    textValue?: string
    boolValue?: boolean
  }
}
type Variable = {
  guid: Guid
  name: string
  isSoftDeleted?: boolean
  variableResolvedType: "COLOR" | "FLOAT" | "STRING" | "BOOLEAN"
  variableSetID: { guid?: Guid }
  variableDataValues: { entries: { modeID: Guid; variableData: VariableData }[] }
}
type VariableSet = {
  guid: Guid
  name: string
  isSoftDeleted?: boolean
  variableSetModes: { id: Guid; name: string }[]
}

const key = (g: Guid) => `${g.sessionID}:${g.localID}`

function fail(message: string): never {
  console.error(`✖ ${message}`)
  process.exit(1)
}

// --- read the Figma file ----------------------------------------------------

const figPath = resolve(args.fig)
const outPath = resolve(args.out)
const nodes = readFigMessage(figPath).nodeChanges as FigNode[]
const sets = nodes.filter((n) => n.type === "VARIABLE_SET") as unknown as VariableSet[]
const variables = nodes.filter((n) => n.type === "VARIABLE") as unknown as Variable[]

const variableByGuid = new Map(variables.map((v) => [key(v.guid), v]))
const setByGuid = new Map(sets.map((s) => [key(s.guid), s]))
const variablesBySet = new Map<string, Variable[]>()
for (const v of variables) {
  if (!v.variableSetID.guid) continue // variable from an external library
  const k = key(v.variableSetID.guid)
  variablesBySet.set(k, [...(variablesBySet.get(k) ?? []), v])
}

// The file holds several empty collections named like the live ones, so pick
// the one with the most variables.
function liveSet(name: string): VariableSet {
  const candidates = sets
    .filter((s) => s.name === name && !s.isSoftDeleted)
    .sort((a, b) => count(b) - count(a))
  if (!candidates[0] || count(candidates[0]) === 0) fail(`No "${name}" variable collection with variables`)
  return candidates[0]
  function count(s: VariableSet) {
    return variablesBySet.get(key(s.guid))?.length ?? 0
  }
}

const primitives = liveSet("Primitives")
const semantic = liveSet("Semantic")

const modeIds = {} as Record<Mode, Guid>
for (const mode of ["light", "dark"] as const) {
  const found = semantic.variableSetModes.find((m) => m.name.toLowerCase() === mode)
  if (!found) fail(`Semantic collection has no "${mode}" mode`)
  modeIds[mode] = found.id
}

// --- decide what is emitted -------------------------------------------------

const cssName = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

function isEmitted(v: Variable): boolean {
  if (v.isSoftDeleted || v.variableResolvedType === "STRING" || v.variableResolvedType === "BOOLEAN") return false
  const setKey = v.variableSetID.guid && key(v.variableSetID.guid)
  if (setKey === key(semantic.guid)) return !IGNORED_SEMANTIC_PREFIXES.some((p) => v.name.startsWith(p))
  return setKey === key(primitives.guid)
}

function varName(v: Variable): string {
  const prefix = key(v.variableSetID.guid!) === key(primitives.guid) ? "primitive-" : ""
  return `--${prefix}${cssName(v.name)}`
}

// --- resolve values ---------------------------------------------------------

const toHex = ({ r, g, b, a }: Rgba) => {
  const hex = (c: number) => Math.round(c * 255).toString(16).padStart(2, "0")
  return `#${hex(r)}${hex(g)}${hex(b)}${a < 0.9995 ? hex(a) : ""}`
}

const toCss = (v: Variable, data: VariableData): string => {
  if (data.value.colorValue) return toHex(data.value.colorValue)
  const f = data.value.floatValue
  if (f === undefined) fail(`${v.name} has no color or number value`)
  const n = Number.isInteger(f) ? String(f) : String(Number(f.toFixed(4)))
  return /weight|opacity/i.test(v.name) ? n : `${n}px`
}

// Alias targets in another collection use that collection's own mode.
function modeFor(target: Variable, mode: Guid): Guid {
  const set = setByGuid.get(key(target.variableSetID.guid!))
  if (!set) fail(`${target.name} belongs to an unknown collection`)
  return set.variableSetModes.find((m) => key(m.id) === key(mode))?.id ?? set.variableSetModes[0].id
}

function literal(v: Variable, mode: Guid): string {
  const entry = v.variableDataValues.entries.find((e) => key(e.modeID) === key(mode))
  if (!entry) fail(`${v.name} has no value for mode ${key(mode)}`)
  const { variableData: data } = entry
  if (data.dataType !== "ALIAS") return toCss(v, data)
  const target = variableByGuid.get(key(data.value.alias!.guid))
  if (!target) fail(`${v.name} aliases a variable outside this file`)
  return literal(target, modeFor(target, mode))
}

// Prefer `var(--target)` so the lineage Primitive → Semantic stays visible.
function emitValue(v: Variable, mode: Guid): string {
  const entry = v.variableDataValues.entries.find((e) => key(e.modeID) === key(mode))
  if (entry?.variableData.dataType === "ALIAS") {
    const target = variableByGuid.get(key(entry.variableData.value.alias!.guid))
    if (target && isEmitted(target) && target.variableSetID.guid) return `var(${varName(target)})`
  }
  return literal(v, mode)
}

// --- collect ----------------------------------------------------------------

type Token = { name: string; light: string; dark: string }

function collect(set: VariableSet, modes: { light: Guid; dark: Guid }): Token[] {
  const seen = new Map<string, string>()
  const tokens: Token[] = []
  for (const v of variablesBySet.get(key(set.guid)) ?? []) {
    if (!isEmitted(v)) continue
    const name = varName(v)
    if (seen.has(name)) fail(`"${v.name}" and "${seen.get(name)}" both become ${name}`)
    seen.set(name, v.name)
    tokens.push({ name, light: emitValue(v, modes.light), dark: emitValue(v, modes.dark) })
  }
  return tokens.sort((a, b) => a.name.localeCompare(b.name))
}

const primitiveMode = primitives.variableSetModes[0].id
const primitiveTokens = collect(primitives, { light: primitiveMode, dark: primitiveMode })
const semanticTokens = collect(semantic, modeIds)

// --- write ------------------------------------------------------------------

const decl = (name: string, value: string) => `  ${name}: ${value};`
const isTheme = (t: Token) => THEME_NAMESPACES.some((ns) => t.name.startsWith(`--${ns}`))
const theme = semanticTokens.filter(isTheme)
const plain = semanticTokens.filter((t) => !isTheme(t))
const darkOverrides = semanticTokens.filter((t) => t.dark !== t.light)

// Each Luna type style (`type-scale/<style>/{size,line height,tracking,weight}`)
// becomes a Tailwind text utility such as `text-body-medium`.
const plainNames = new Set(plain.map((t) => t.name))
const typeStyles = plain
  .map((t) => t.name.match(/^--type-scale-(.+)-size$/)?.[1])
  .filter((style): style is string => style !== undefined)
const typography = typeStyles.flatMap((style) => {
  const part = (suffix: string) => {
    const name = `--type-scale-${style}-${suffix}`
    if (!plainNames.has(name)) fail(`Type style "${style}" has no ${name}`)
    return `var(${name})`
  }
  return [
    decl(`--text-${style}`, part("size")),
    decl(`--text-${style}--line-height`, part("line-height")),
    decl(`--text-${style}--letter-spacing`, part("tracking")),
    decl(`--text-${style}--font-weight`, part("weight")),
  ]
})

const css = [
  "/* Generated by scripts/extract-tokens.mts from the Luna Figma file. Do not edit; run `pnpm tokens`. */",
  "",
  "/* Semantic tokens that match Tailwind namespaces, so `bg-primary` and `p-medium` exist. */",
  "@theme static {",
  "  --color-*: initial; /* only Luna's Semantic colors are available as utilities */",
  ...theme.map((t) => decl(t.name, t.light)),
  "",
  ...typography,
  "}",
  "",
  "/* Primitives: raw values. Components must not use these directly. */",
  ":root {",
  ...primitiveTokens.map((t) => decl(t.name, t.light)),
  "",
  "  /* Semantic tokens without a Tailwind namespace, light Mode */",
  ...plain.map((t) => decl(t.name, t.light)),
  "}",
  "",
  "/* Semantic tokens whose dark Mode value differs from light */",
  ".dark {",
  ...darkOverrides.map((t) => decl(t.name, t.dark)),
  "}",
  "",
].join("\n")

mkdirSync(dirname(outPath), { recursive: true })
writeFileSync(outPath, css)

const skipped = (set: VariableSet) =>
  (variablesBySet.get(key(set.guid)) ?? []).filter((v) => !isEmitted(v))
const reason = (v: Variable) =>
  v.isSoftDeleted ? "soft-deleted" : v.variableResolvedType === "STRING" ? "string" : "ignored group"
const tally = (set: VariableSet) => {
  const counts: Record<string, number> = {}
  for (const v of skipped(set)) counts[reason(v)] = (counts[reason(v)] ?? 0) + 1
  return JSON.stringify(counts)
}

console.log(`Wrote ${outPath}`)
console.log(`  Primitives: ${primitiveTokens.length} emitted, skipped ${tally(primitives)}`)
console.log(
  `  Semantic:   ${semanticTokens.length} emitted (${theme.length} @theme, ${plain.length} plain, ${darkOverrides.length} differ in dark), skipped ${tally(semantic)}`,
)
