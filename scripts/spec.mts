// Prints a compact implementation spec for a page of the Luna Figma file.
//
//   pnpm spec --list                       list the pages
//   pnpm spec Buttons                      spec for a page, by name or node id
//   pnpm spec Buttons --only Primary       only sets whose name contains "Primary"
//   pnpm spec Buttons --variant "State=Hover"   full trees for matching variants
//   pnpm spec Buttons --raw                full tree of every variant, no diffing
//   pnpm spec Buttons --internal           also detail loose internal/hidden sub-components
//   pnpm spec Buttons --stdout             print the spec instead of writing a file
//
// The spec is written to `.figma-specs/<page>.md` (git-ignored). It lists each
// component set's variant properties, one full "base" variant, how every other
// variant differs from it, and the light/dark value of every token used.

import { mkdirSync, writeFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { parseArgs } from "node:util"
import { readFigMessage } from "./lib/fig.mts"
import {
  aliasTarget,
  collectComponents,
  describer,
  effectiveTree,
  findPage,
  indexFigma,
  kids,
  listPages,
  parseVariantName,
  valueOf,
  type ComponentSet,
  type FigmaIndex,
  type Node,
} from "./lib/figma-tree.mts"
import { fail, reportFigmaErrors } from "./lib/variables.mts"

reportFigmaErrors()

const { values: args, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    fig: { type: "string", default: "🌘 Luna Fusion.fig" },
    out: { type: "string" },
    list: { type: "boolean", default: false },
    only: { type: "string" },
    variant: { type: "string" },
    raw: { type: "boolean", default: false },
    stdout: { type: "boolean", default: false },
    "public-only": { type: "boolean", default: false },
    internal: { type: "boolean", default: false },
  },
})

const ix = indexFigma(readFigMessage(resolve(args.fig)).nodeChanges)

if (args.list) {
  for (const page of listPages(ix)) console.log(`${page.guid.sessionID}-${page.guid.localID}\t${page.name.trim()}`)
  process.exit(0)
}

const query = positionals[0]
if (!query) fail("Give a page name or node id, or use --list. Example: pnpm spec Buttons")
const page = findPage(ix, query)
if (!page) fail(`No page matches "${query}". Use --list to see the pages.`)

// --- helpers ----------------------------------------------------------------

const stripHtml = (html: string) =>
  html.replace(/<\/p>/g, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\n{2,}/g, "\n").trim()

const slug = (s: string) => s.replace(/^[\s↳]+/, "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

const used = new Set<string>()
const describe = describer(ix, used)

type Line = { key: string; depth: number; text: string }

function linesOf(variant: Node): Line[] {
  return effectiveTree(ix, variant).map((entry) => ({ key: entry.key, depth: entry.depth, text: describe(entry) }))
}

const tree = (lines: Line[]) => lines.map((l) => `${"  ".repeat(l.depth)}${l.text}`).join("\n")

/** What changed between two descriptions of the same node. */
function changes(from: string, to: string): string {
  const a = from.split("; ")
  const b = to.split("; ")
  const removed = a.filter((x) => !b.includes(x))
  const added = b.filter((x) => !a.includes(x))
  return `${removed.length ? `-[${removed.join("; ")}] ` : ""}${added.length ? `+[${added.join("; ")}]` : ""}`.trim()
}

function diff(base: Line[], other: Line[]): string[] {
  const baseMap = new Map(base.map((l) => [l.key, l.text]))
  const otherMap = new Map(other.map((l) => [l.key, l.text]))
  const out: string[] = []
  for (const [k, text] of otherMap) {
    if (!baseMap.has(k)) out.push(`+ ${k}: ${text}`)
    else if (baseMap.get(k) !== text) out.push(`~ ${k}: ${changes(baseMap.get(k)!, text)}`)
  }
  // A removed subtree is one line: its top node and how many nodes below it went too.
  const removed = [...baseMap.keys()].filter((k) => !otherMap.has(k))
  for (const k of removed) {
    if (removed.some((other) => k.startsWith(`${other}/`))) continue
    const below = removed.filter((other) => other.startsWith(`${k}/`)).length
    out.push(below ? `- ${k} (and ${below} nodes below it)` : `- ${k}`)
  }
  return out
}

function propertyOrders(set: ComponentSet): Record<string, string[]> {
  const orders: Record<string, string[]> = {}
  for (const o of set.node.stateGroupPropertyValueOrders ?? []) orders[o.property] = o.values
  for (const v of set.variants) {
    for (const [k, val] of Object.entries(parseVariantName(v.name))) {
      orders[k] ??= []
      if (!orders[k].includes(val)) orders[k].push(val)
    }
  }
  return orders
}

/** The plain variant: every property at its default (the first value, or False for True/False). */
function defaultValue(values: string[] | undefined): string | undefined {
  if (!values) return undefined
  const isBoolean = values.length === 2 && values.includes("True") && values.includes("False")
  return isBoolean ? "False" : values[0]
}

function pickBase(set: ComponentSet, orders: Record<string, string[]>): Node {
  const score = (v: Node) =>
    Object.entries(parseVariantName(v.name)).filter(([k, val]) => defaultValue(orders[k]) === val).length
  return [...set.variants].sort((a, b) => score(b) - score(a))[0]
}

function describeProps(set: ComponentSet): string[] {
  const out: string[] = []
  const defs = set.node.componentPropDefs ?? set.variants[0]?.componentPropDefs ?? []
  for (const d of defs) {
    if (d.type === "VARIANT" || !d.name) continue
    const initial = d.initialValue ? Object.values(d.initialValue)[0] : undefined
    out.push(`- ${d.name} (${d.type}${initial !== undefined ? `, default ${JSON.stringify(initial)}` : ""})`)
  }
  return out
}

// --- one component set ------------------------------------------------------

function specSet(set: ComponentSet): string[] {
  const out: string[] = []
  const orders = propertyOrders(set)
  const base = pickBase(set, orders)
  const baseLines = linesOf(base)

  out.push(`## ${set.name}`, "")
  out.push(`${set.visibility} · node ${set.node.guid.sessionID}-${set.node.guid.localID} · ${set.variants.length} variant${set.variants.length === 1 ? "" : "s"}`, "")
  if (set.node.description) out.push(`Description: ${stripHtml(set.node.description)}`, "")

  const propLines = Object.entries(orders).map(([k, v]) => `- ${k}: ${v.join(" | ")}`)
  if (propLines.length) out.push("Variant properties:", ...propLines, "")
  const extra = describeProps(set)
  if (extra.length) out.push("Component properties:", ...extra, "")

  if (set.variants.length > 1) {
    // Which combinations exist: group by every property except the one with most values.
    const names = set.variants.map((v) => parseVariantName(v.name))
    const stateKey = Object.keys(orders).includes("State") ? "State" : Object.keys(orders)[0]
    const groups = new Map<string, string[]>()
    for (const n of names) {
      const { [stateKey]: state, ...rest } = n
      const label = Object.entries(rest).map(([k, v]) => `${k}=${v}`).join(", ") || "(all)"
      groups.set(label, [...(groups.get(label) ?? []), state])
    }
    out.push(`Combinations that exist (${stateKey} values per combination):`)
    for (const [label, states] of groups) {
      const rank = (x: string) => orders[stateKey]?.indexOf(x) ?? 0
      out.push(`- ${label}: ${[...states].sort((a, b) => rank(a) - rank(b)).join(", ")}`)
    }
    out.push("")
  }

  if (args.raw || args.variant) {
    const wanted = args.variant ? set.variants.filter((v) => v.name.includes(args.variant!)) : set.variants
    for (const v of wanted) out.push(`### ${v.name}`, "```", tree(linesOf(v)), "```", "")
    return out
  }

  out.push(`### Base variant: ${base.name}`, "```", tree(baseLines), "```", "")
  if (set.variants.length === 1) return out

  // Variants are compared in two steps so repeated changes are written once:
  // each combination of the non-State properties is diffed against the base, and
  // each State is diffed against the default State of its own combination.
  const stateKey = "State" in orders ? "State" : Object.keys(orders)[0]
  const combos = new Map<string, Node[]>()
  for (const v of set.variants) {
    const label =
      Object.entries(parseVariantName(v.name))
        .filter(([k]) => k !== stateKey)
        .map(([k, val]) => `${k}=${val}`)
        .join(", ") || "(all)"
    combos.set(label, [...(combos.get(label) ?? []), v])
  }
  const rank = (v: Node) => orders[stateKey]?.indexOf(parseVariantName(v.name)[stateKey]) ?? 0
  const cache = new Map<Node, Line[]>([[base, baseLines]])
  const lines = (v: Node) => cache.get(v) ?? (cache.set(v, linesOf(v)), cache.get(v)!)

  const structure: string[] = []
  const stateDiffs = new Map<string, string[]>()
  const identical: string[] = []
  for (const [label, variants] of combos) {
    const sorted = [...variants].sort((a, b) => rank(a) - rank(b))
    const first = sorted[0]
    if (first !== base) {
      const d = diff(baseLines, lines(first))
      structure.push(`**${label}** (${stateKey}=${parseVariantName(first.name)[stateKey]}) vs base:`, d.length ? "```\n" + d.join("\n") + "\n```" : "no differences")
    }
    for (const v of sorted.slice(1)) {
      const d = diff(lines(first), lines(v))
      const name = `${label} / ${stateKey}=${parseVariantName(v.name)[stateKey]}`
      if (!d.length) identical.push(name)
      else stateDiffs.set(d.join("\n"), [...(stateDiffs.get(d.join("\n")) ?? []), name])
    }
  }
  if (structure.length) out.push(`### Structure of the other combinations`, "", ...structure.flatMap((l) => [l, ""]))
  out.push(`### ${stateKey} differences (each vs the default ${stateKey} of the same combination)`, "")
  if (identical.length) out.push(`Identical to default: ${identical.join("; ")}`, "")
  for (const [text, names] of stateDiffs) out.push(`${names.join("; ")}`, "```", text, "```", "")
  return out
}

// --- token table ------------------------------------------------------------

function tokenTable(ix: FigmaIndex): string[] {
  const rows = [...used]
    .map((k) => ix.vars.variableByGuid.get(k))
    .filter((v): v is NonNullable<typeof v> => Boolean(v))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((v) => {
      const light = valueOf(ix, v, "light")
      const dark = valueOf(ix, v, "dark")
      const via = aliasTarget(ix, v)
      return `| \`${v.name}\` | ${light} | ${dark === light ? "same" : dark} | ${via ?? ""} |`
    })
  return ["## Tokens used", "", "| Token | Light | Dark | Alias of |", "|---|---|---|---|", ...rows, ""]
}

// --- page text --------------------------------------------------------------

function pageText(): string[] {
  const texts = new Set<string>()
  const walk = (n: Node, insideComponent: boolean) => {
    for (const c of kids(ix, n)) {
      const inside = insideComponent || c.type === "SYMBOL" || (c.type === "FRAME" && c.isStateGroup)
      if (c.type === "TEXT" && !inside) {
        const t = String(c.textData?.characters ?? "").trim()
        if (t.length > 25) texts.add(t.replace(/\s+/g, " "))
      } else if (c.type !== "INSTANCE") walk(c, inside)
    }
  }
  walk(page, false)
  const joined = [...texts].join("\n\n")
  if (!joined) return []
  return ["## Documentation text on the page", "", joined.length > 9000 ? `${joined.slice(0, 9000)}\n… (truncated)` : joined, ""]
}

// --- example frames ---------------------------------------------------------

/**
 * What the page itself shows besides its component sets: frames such as "States", "Sizes" or "Behavior",
 * as an outline of their labels and the components they place. Docs and the overview are skipped (the page
 * text covers them). Use it to find states and behavior the component sets do not hold, then read the
 * instances it names with --only or --internal.
 */
function pageExamples(): string[] {
  const lines: string[] = []
  const skip = /^(overview|do \/ don't|do|don't|luna 2\.1|\._?frame header|frame title)$/i
  const label = (n: Node) => n.name.replace(/\s+/g, " ").trim()
  const walk = (n: Node, depth: number) => {
    for (const c of kids(ix, n)) {
      if (c.type === "SYMBOL" || (c.type === "FRAME" && c.isStateGroup)) continue
      const name = label(c)
      if (skip.test(name) || /overview$/i.test(name)) continue
      const hidden = c.visible === false ? " (hidden)" : ""
      if (c.type === "TEXT") {
        const t = String(c.textData?.characters ?? "").replace(/\s+/g, " ").trim()
        if (t && t.length <= 60) lines.push(`${"  ".repeat(depth)}- "${t}"${hidden}`)
      } else if (c.type === "INSTANCE") {
        lines.push(`${"  ".repeat(depth)}- ${name}${hidden}`)
      } else if (/^frame( \d+)?$/i.test(name)) {
        // Figma's anonymous wrappers add nothing: list what is inside at the same depth.
        walk(c, depth)
      } else if (depth < 8) {
        const before = lines.length
        lines.push(`${"  ".repeat(depth)}- ${name}`)
        walk(c, depth + 1)
        // Drop frames that held nothing worth listing.
        if (lines.length === before + 1) lines.pop()
      }
    }
  }
  walk(page, 0)
  if (!lines.length) return []
  const shown = lines.slice(0, 150)
  return [
    "## Example frames on the page (states, sizes and behavior the page shows; instances name the component used)",
    "",
    ...shown,
    ...(lines.length > shown.length ? [`… (${lines.length - shown.length} more lines)`] : []),
    "",
  ]
}

// --- assemble ---------------------------------------------------------------

let sets = collectComponents(ix, page)
if (args["public-only"]) sets = sets.filter((s) => s.visibility === "public")
if (args.only) sets = sets.filter((s) => s.name.toLowerCase().includes(args.only!.toLowerCase()))
const order = { public: 0, internal: 1, hidden: 2 }
sets.sort((a, b) => order[a.visibility] - order[b.visibility])

// Loose internal or hidden components are sub-parts already expanded inside the
// public variants, so they are only listed. Internal state groups (like `_Field`)
// hold states the public components do not show, so they are specified in full.
const detailed = (s: ComponentSet) =>
  args.internal || s.visibility === "public" || (s.visibility === "internal" && s.variants.length > 1)
const body: string[] = []
for (const set of sets.filter(detailed)) body.push(...specSet(set))
const skipped = sets.filter((s) => !detailed(s)).map((s) => s.name)
if (skipped.length) body.push("## Not detailed (sub-parts already shown inside the variants above; use --internal)", "", skipped.map((n) => `- ${n}`).join("\n"), "")

const doc = [
  `# Spec: ${page.name.replace(/^[\s↳]+/, "").trim()}`,
  "",
  `Page node ${page.guid.sessionID}-${page.guid.localID}. Generated by \`pnpm spec\` from the Luna Figma file; do not edit.`,
  "",
  `Sets: ${sets.map((s) => `${s.name} (${s.visibility}${s.variants.length > 1 ? `, ${s.variants.length}` : ""})`).join(", ") || "none found"}`,
  "",
  "Reading notes: `VAR[token]` is a bound token (values are in the table at the end; cached colors in the file are unreliable). `(unbound)` is a literal. `⚠` marks text nodes whose stored numbers disagree with their text style. `HIDDEN` with `props{VISIBLE→Name}` is switched by that boolean component property and is expanded (check the property's default); other hidden nodes are shown but not expanded.",
  "",
  ...body,
  ...tokenTable(ix),
  ...pageExamples(),
  ...pageText(),
].join("\n")

if (args.stdout) {
  console.log(doc)
} else {
  const out = resolve(args.out ?? `.figma-specs/${slug(page.name)}.md`)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, doc)
  console.log(`Wrote ${out}`)
  console.log(`  ${sets.length} sets, ${doc.split("\n").length} lines, ${used.size} tokens`)
}
