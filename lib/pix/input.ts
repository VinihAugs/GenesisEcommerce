import { products } from "../catalog/mock-data"
import { validProduct, type Line } from "../domain"
export class InputError extends Error {
  constructor(public status: number) {
    super("Invalid request")
  }
}
export async function jsonBody(req: Request) {
  if (req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json")
    throw new InputError(415)
  const max = 4096
  if (Number(req.headers.get("content-length")) > max) throw new InputError(413)
  const reader = req.body?.getReader()
  if (!reader) throw new InputError(400)
  const bytes = new Uint8Array(max)
  let size = 0
  let timedOut = false
  const timeout = setTimeout(() => {
    timedOut = true
    void reader.cancel().catch(() => {})
  }, 5000)
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (timedOut) throw new InputError(408)
      if (done) break
      if (size + value.byteLength > max) {
        void reader.cancel().catch(() => {})
        throw new InputError(413)
      }
      bytes.set(value, size)
      size += value.byteLength
    }
    const data = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, size)))
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new InputError(400)
    return data as Record<string, unknown>
  } catch (e) {
    throw e instanceof InputError ? e : new InputError(400)
  } finally {
    clearTimeout(timeout)
    reader.releaseLock()
  }
}
export function cart(input: unknown) {
  if (!Array.isArray(input) || !input.length || input.length > products.length) return null
  const lines: Line[] = []
  for (const row of input) {
    const p = products.find((p) => p.id === row?.id)
    if (
      !p ||
      Object.keys(row).length !== 2 ||
      !validProduct(p) ||
      lines.some((l) => l.id === p.id) ||
      !Number.isInteger(row.quantity) ||
      row.quantity < 1 ||
      row.quantity > p.stock
    )
      return null
    lines.push({ ...p, quantity: row.quantity })
  }
  return lines
}
export function limiter() {
  const limits = new Map<string, { end: number; count: number }>()
  return (key: string, max: number, now = Date.now()) => {
    let bucket = limits.get(key)
    if (!bucket || bucket.end <= now) {
      if (limits.size >= 4096) {
        for (const [k, b] of limits) if (b.end <= now) limits.delete(k)
        if (limits.size >= 4096) return false
      }
      bucket = { end: now + 60000, count: 0 }
      limits.set(key, bucket)
    }
    return ++bucket.count <= max
  }
}
