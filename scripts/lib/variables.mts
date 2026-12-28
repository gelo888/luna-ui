// Reads Figma variables (the design tokens) out of a decoded .fig message.
// Shared by `pnpm tokens` and `pnpm spec`.

import type { FigNode } from "./fig.mts"

export type Guid = { sessionID: number; localID: number }
export type Rgba = { r: number; g: number; b: number; a: number }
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
export type Variable = {
  guid: Guid
  name: string
  isSoftDeleted?: boolean
  variableResolvedType: "COLOR" | "FLOAT" | "STRING" | "BOOLEAN"
  variableSetID: { guid?: Guid }
  variableDataValues: { entries: { modeID: Guid; variableData: VariableData }[] }
}
export type VariableSet = {
  guid: Guid
  name: string
  isSoftDeleted?: boolean
  variableSetModes: { id: Guid; name: string }[]
}

export const key = (g: Guid) => `${g.sessionID}:${g.localID}`

export class FigmaError extends Error {}

export function fail(message: string): never {
  throw new FigmaError(message)
}

/** Prints a FigmaError as a one-line message instead of a stack trace. */
export function reportFigmaErrors() {
  process.on("uncaughtException", (error) => {
    if (!(error instanceof FigmaError)) throw error
    console.error(`✖ ${error.message}`)
    process.exit(1)
  })
}

export const toHex = ({ r, g, b, a }: Rgba) => {
  const hex = (c: number) => Math.round(c * 255).toString(16).padStart(2, "0")
  return `#${hex(r)}${hex(g)}${hex(b)}${a < 0.9995 ? hex(a) : ""}`
}

export function indexVariables(nodes: FigNode[]) {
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
    const count = (s: VariableSet) => variablesBySet.get(key(s.guid))?.length ?? 0
    const candidates = sets.filter((s) => s.name === name && !s.isSoftDeleted).sort((a, b) => count(b) - count(a))
    if (!candidates[0] || count(candidates[0]) === 0) fail(`No "${name}" variable collection with variables`)
    return candidates[0]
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

  /** The CSS-ready value of a variable in a mode, following aliases to the end. */
  function literal(v: Variable, mode: Guid): string {
    const entry = v.variableDataValues.entries.find((e) => key(e.modeID) === key(mode))
    if (!entry) fail(`${v.name} has no value for mode ${key(mode)}`)
    const { variableData: data } = entry
    if (data.dataType === "ALIAS") {
      const target = variableByGuid.get(key(data.value.alias!.guid))
      if (!target) fail(`${v.name} aliases a variable outside this file`)
      return literal(target, modeFor(target, mode))
    }
    if (data.dataType === "STRING") return String(data.value.textValue ?? "")
    if (data.dataType === "BOOLEAN") return String(data.value.boolValue ?? false)
    return toCss(v, data)
  }

  return { sets, variables, variableByGuid, setByGuid, variablesBySet, liveSet, modeFor, literal }
}
