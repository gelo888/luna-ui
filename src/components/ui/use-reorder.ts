"use client"

import * as React from "react"

/** The ids with `id` moved to sit before position `insertAt` of the current order. */
function move(ids: string[], id: string, insertAt: number): string[] {
  const from = ids.indexOf(id)
  const rest = ids.filter((x) => x !== id)
  rest.splice(insertAt > from ? insertAt - 1 : insertAt, 0, id)
  return rest
}

type Drop = { id: string; side: "before" | "after" }

/**
 * Drag and drop, and Alt with the arrow keys, for a list of items that each have an id: the logic CardList has,
 * for Table's rows and the column settings. The handle is dragged, the item is the drop target. Dragging uses the
 * browser's own drag and drop, so it does not work on touch screens. Not exported from luna-ui.
 *
 * `axis` is the way the items stack, and so which arrow keys move them.
 */
function useReorder({
  ids,
  onReorder,
  nameOf,
  describe,
  root,
}: {
  ids: string[]
  onReorder?: (ids: string[]) => void
  nameOf: (id: string) => string
  /** What the live region says after a move. */
  describe: (name: string, position: number, total: number) => string
  /** A move can remount the handle, so focus is given back to it inside this element. */
  root: React.RefObject<HTMLElement | null>
}) {
  const [draggingId, setDraggingId] = React.useState<string | null>(null)
  const [drop, setDrop] = React.useState<Drop | null>(null)
  const [announcement, setAnnouncement] = React.useState("")
  const focusId = React.useRef<string | null>(null)

  React.useEffect(() => {
    if (!focusId.current) return
    root.current?.querySelector<HTMLElement>(`[data-reorder-handle="${CSS.escape(focusId.current)}"]`)?.focus()
    focusId.current = null
  })

  const clear = () => {
    setDraggingId(null)
    setDrop(null)
  }

  const commit = (id: string, next: string[]) => {
    onReorder?.(next)
    setAnnouncement(describe(nameOf(id), next.indexOf(id) + 1, next.length))
  }

  const handleProps = (id: string) => ({
    "data-reorder-handle": id,
    draggable: onReorder ? true : undefined,
    onDragStart: (event: React.DragEvent<HTMLElement>) => {
      event.dataTransfer.setData("text/plain", id)
      event.dataTransfer.effectAllowed = "move"
      // Drag the whole row, not just the handle.
      const item = event.currentTarget.closest<HTMLElement>("[data-reorder-item]")
      if (item) event.dataTransfer.setDragImage(item, 16, 16)
      setDraggingId(id)
    },
    onDragEnd: clear,
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      if (!onReorder || !event.altKey || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return
      const from = ids.indexOf(id)
      const to = from + (event.key === "ArrowUp" ? -1 : 1)
      if (from < 0 || to < 0 || to >= ids.length) return
      event.preventDefault()
      const next = [...ids]
      next.splice(to, 0, ...next.splice(from, 1))
      focusId.current = id
      commit(id, next)
    },
  })

  const itemProps = (id: string) => ({
    "data-reorder-item": id,
    "data-dragging": draggingId === id ? "" : undefined,
    "data-drop": drop && drop.id === id ? drop.side : undefined,
    onDragOver: (event: React.DragEvent<HTMLElement>) => {
      if (!draggingId || !onReorder) return
      event.preventDefault()
      const rect = event.currentTarget.getBoundingClientRect()
      const side = event.clientY < rect.top + rect.height / 2 ? "before" : "after"
      const insertAt = ids.indexOf(id) + (side === "after" ? 1 : 0)
      const from = ids.indexOf(draggingId)
      // Dropping an item where it already is changes nothing, so show no line.
      setDrop(insertAt === from || insertAt === from + 1 ? null : { id, side })
    },
    onDrop: (event: React.DragEvent<HTMLElement>) => {
      if (!draggingId || !drop) return clear()
      event.preventDefault()
      const target = ids.indexOf(drop.id) + (drop.side === "after" ? 1 : 0)
      commit(draggingId, move(ids, draggingId, target))
      clear()
    },
  })

  return { draggingId, announcement, handleProps, itemProps, clearDrop: () => setDrop(null) }
}

export { useReorder }
