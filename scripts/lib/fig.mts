import { readFileSync } from "node:fs"
import { inflateRawSync, zstdDecompressSync } from "node:zlib"

// A .fig file is a zip whose canvas.fig entry is "fig-kiwi": a header, a
// deflate-compressed Kiwi schema chunk, and a zstd-compressed Kiwi message chunk.

type FigValue =
  | boolean
  | number
  | string
  | FigValue[]
  | { [field: string]: FigValue }

export type FigNode = { [field: string]: FigValue }

export type FigMessage = { nodeChanges: FigNode[] } & FigNode

export function readFigMessage(figPath: string): FigMessage {
  const canvas = readZipEntry(readFileSync(figPath), "canvas.fig")
  const [schemaChunk, dataChunk] = readChunks(canvas)
  const schema = decodeSchema(inflateRawSync(schemaChunk))
  return decodeMessage(schema, zstdDecompressSync(dataChunk)) as FigMessage
}

function readZipEntry(zip: Buffer, name: string): Buffer {
  // Find the end-of-central-directory record, then walk the central directory.
  let eocd = zip.length - 22
  while (eocd >= 0 && zip.readUInt32LE(eocd) !== 0x06054b50) eocd--
  if (eocd < 0) throw new Error("Not a zip file")
  const count = zip.readUInt16LE(eocd + 10)
  let p = zip.readUInt32LE(eocd + 16)
  for (let i = 0; i < count; i++) {
    const method = zip.readUInt16LE(p + 10)
    const size = zip.readUInt32LE(p + 20)
    const nameLen = zip.readUInt16LE(p + 28)
    const extraLen = zip.readUInt16LE(p + 30)
    const commentLen = zip.readUInt16LE(p + 32)
    const localOffset = zip.readUInt32LE(p + 42)
    const entryName = zip.toString("utf8", p + 46, p + 46 + nameLen)
    if (entryName === name) {
      const dataStart =
        localOffset +
        30 +
        zip.readUInt16LE(localOffset + 26) +
        zip.readUInt16LE(localOffset + 28)
      const raw = zip.subarray(dataStart, dataStart + size)
      if (method === 0) return raw
      if (method === 8) return inflateRawSync(raw)
      throw new Error(`Unsupported zip compression method ${method}`)
    }
    p += 46 + nameLen + extraLen + commentLen
  }
  throw new Error(`${name} not found in zip`)
}

function readChunks(canvas: Buffer): Buffer[] {
  if (canvas.toString("ascii", 0, 8) !== "fig-kiwi") {
    throw new Error("canvas.fig is not a fig-kiwi file")
  }
  const chunks: Buffer[] = []
  let p = 12 // 8-byte magic + 4-byte format version
  while (p + 4 <= canvas.length) {
    const length = canvas.readUInt32LE(p)
    chunks.push(canvas.subarray(p + 4, p + 4 + length))
    p += 4 + length
  }
  if (chunks.length < 2) throw new Error("Expected a schema and a data chunk")
  return chunks
}

class Reader {
  p = 0
  readonly b: Buffer

  constructor(b: Buffer) {
    this.b = b
  }

  byte(): number {
    return this.b[this.p++]
  }

  // Variable-length integers can exceed 32 bits, so avoid bitwise operators.
  uvar(): number {
    let result = 0
    let scale = 1
    for (;;) {
      const c = this.b[this.p++]
      result += (c & 127) * scale
      if (c < 128) return result
      scale *= 128
    }
  }

  ivar(): number {
    const v = this.uvar()
    return v % 2 === 1 ? -(Math.floor(v / 2) + 1) : Math.floor(v / 2)
  }

  cstr(): string {
    const end = this.b.indexOf(0, this.p)
    const s = this.b.toString("utf8", this.p, end)
    this.p = end + 1
    return s
  }

  float(): number {
    if (this.b[this.p] === 0) {
      this.p++
      return 0
    }
    // Kiwi floats are stored with the exponent rotated to the low byte.
    const bits = this.b.readUInt32LE(this.p)
    this.p += 4
    const swapped = ((bits << 23) | (bits >>> 9)) >>> 0
    const view = Buffer.alloc(4)
    view.writeUInt32LE(swapped)
    return view.readFloatLE()
  }
}

type FieldDef = { name: string; type: number; isArray: boolean; value: number }
type TypeDef = { name: string; kind: number; fields: FieldDef[] }

const ENUM = 0
const STRUCT = 1
const BUILTIN = ["bool", "byte", "int", "uint", "float", "string", "int64", "uint64"]

function decodeSchema(buf: Buffer): TypeDef[] {
  const r = new Reader(buf)
  const defs: TypeDef[] = []
  for (let n = r.uvar(); n > 0; n--) {
    const name = r.cstr()
    const kind = r.byte()
    const fields: FieldDef[] = []
    for (let f = r.uvar(); f > 0; f--) {
      fields.push({
        name: r.cstr(),
        type: r.ivar(),
        isArray: r.byte() === 1,
        value: r.uvar(),
      })
    }
    defs.push({ name, kind, fields })
  }
  return defs
}

function decodeMessage(defs: TypeDef[], buf: Buffer): FigValue {
  const root = defs.findIndex((d) => d.name === "Message")
  if (root < 0) throw new Error("Schema has no Message type")
  return readType(defs, new Reader(buf), root)
}

function readType(defs: TypeDef[], r: Reader, type: number): FigValue {
  if (type < 0) {
    switch (BUILTIN[~type]) {
      case "bool":
        return r.byte() === 1
      case "byte":
        return r.byte()
      case "int":
        return r.ivar()
      case "float":
        return r.float()
      case "string":
        return r.cstr()
      default:
        return r.uvar() // uint, int64, uint64
    }
  }

  const def = defs[type]
  if (def.kind === ENUM) {
    const v = r.uvar()
    return def.fields.find((f) => f.value === v)?.name ?? v
  }

  const readField = (f: FieldDef): FigValue => {
    if (!f.isArray) return readType(defs, r, f.type)
    const items: FigValue[] = []
    for (let n = r.uvar(); n > 0; n--) items.push(readType(defs, r, f.type))
    return items
  }

  const out: { [field: string]: FigValue } = {}
  if (def.kind === STRUCT) {
    for (const f of def.fields) out[f.name] = readField(f)
    return out
  }
  // Message: a sequence of (field id, value) pairs ended by id 0.
  for (let id = r.uvar(); id !== 0; id = r.uvar()) {
    const f = def.fields.find((field) => field.value === id)
    if (!f) throw new Error(`Unknown field ${id} in ${def.name} at ${r.p}`)
    out[f.name] = readField(f)
  }
  return out
}
