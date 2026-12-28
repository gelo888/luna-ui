"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type ItemProps = { id?: string; moveIcon?: boolean; title?: React.ReactNode; "aria-describedby"?: string }

type CardListProps = Omit<React.ComponentProps<"div">, "role" | "onDrop"> & {
  /**
   * Called with the new order of the cards' `id`s after one is moved. You own the order: render the
   * cards in it. Without `onReorder` the list is not reorderable.
   */
  onReorder?: (ids: string[]) => void
}

/** The ids with `id` moved to sit before position `insertAt` of the current order. */
function move(ids: string[], id: string, insertAt: number): string[] {
  const from = ids.indexOf(id)
  const rest = ids.filter((x) => x !== id)
  rest.splice(insertAt > from ? insertAt - 1 : insertAt, 0, id)
  return rest
}

/**
 * A vertical list of Cards. A Card with an `id` and `moveIcon` can be dragged to a new place, or moved
 * with Alt and the up or down arrow. Dragging uses the browser's own drag and drop, so it does not
 * work on touch screens.
 */
function CardList({ onReorder, children, className, onKeyDown, ...props }: CardListProps) {
  const hintId = React.useId()
  const listRef = React.useRef<HTMLDivElement>(null)
  const focusId = React.useRef<string | null>(null)
  const [draggingId, setDraggingId] = React.useState<string | null>(null)
  const [drop, setDrop] = React.useState<{ id: string; side: "before" | "after" } | null>(null)
  const [announcement, setAnnouncement] = React.useState("")

  const items = React.Children.toArray(children).filter((child): child is React.ReactElement<ItemProps> =>
    React.isValidElement(child),
  )
  const ids = items.map((item) => item.props.id)
  const movable = (item: React.ReactElement<ItemProps>) => Boolean(onReorder && item.props.id && item.props.moveIcon)

  // A moved card is re-inserted by React and can lose focus, so give it back after the new order renders.
  React.useEffect(() => {
    if (!focusId.current) return
    listRef.current?.querySelector<HTMLElement>(`[data-card-id="${CSS.escape(focusId.current)}"] [data-slot=card]`)?.focus()
    focusId.current = null
  })

  const reorder = (id: string, next: string[], announce: string) => {
    onReorder?.(next)
    setAnnouncement(`${announce} moved to position ${next.indexOf(id) + 1} of ${next.length}`)
  }

  const labelOf = (item: React.ReactElement<ItemProps>) =>
    typeof item.props.title === "string" ? `"${item.props.title}"` : "Card"

  const clear = () => {
    setDraggingId(null)
    setDrop(null)
  }

  return (
    <>
    <div
      ref={listRef}
      role="list"
      data-slot="card-list"
      className={cn("flex flex-col gap-xsmall", className)}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDrop(null)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || !event.altKey || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return
        const wrapper = (event.target as HTMLElement).closest<HTMLElement>("[data-card-id]")
        const item = items.find((candidate) => candidate.props.id === wrapper?.dataset.cardId)
        // Only the card itself, not something focused inside it.
        if (!item || !movable(item) || (event.target as HTMLElement).dataset.slot !== "card") return
        const from = ids.indexOf(item.props.id)
        const to = from + (event.key === "ArrowUp" ? -1 : 1)
        if (to < 0 || to >= ids.length) return
        event.preventDefault()
        const next = [...ids] as string[]
        next.splice(to, 0, ...next.splice(from, 1))
        focusId.current = item.props.id!
        reorder(item.props.id!, next, labelOf(item))
      }}
      {...props}
    >
      {items.map((item) => {
        const id = item.props.id
        const canMove = movable(item)
        return (
          <div
            key={id ?? item.key}
            role="listitem"
            data-slot="card-list-item"
            data-card-id={id}
            data-drop={drop && drop.id === id ? drop.side : undefined}
            draggable={canMove || undefined}
            onDragStart={(event) => {
              if (!canMove) return
              event.dataTransfer?.setData("text/plain", id!)
              if (event.dataTransfer) event.dataTransfer.effectAllowed = "move"
              setDraggingId(id!)
            }}
            onDragOver={(event) => {
              if (!draggingId || !onReorder) return
              event.preventDefault()
              const rect = event.currentTarget.getBoundingClientRect()
              const side = event.clientY < rect.top + rect.height / 2 ? "before" : "after"
              const insertAt = ids.indexOf(id) + (side === "after" ? 1 : 0)
              const from = ids.indexOf(draggingId)
              // Dropping a card where it already is changes nothing, so show no line.
              setDrop(insertAt === from || insertAt === from + 1 ? null : { id: id!, side })
            }}
            onDrop={(event) => {
              if (!draggingId || !drop) return clear()
              event.preventDefault()
              const target = ids.indexOf(drop.id) + (drop.side === "after" ? 1 : 0)
              const dragged = items.find((candidate) => candidate.props.id === draggingId)!
              reorder(draggingId, move(ids as string[], draggingId, target), labelOf(dragged))
              clear()
            }}
            onDragEnd={clear}
            className={cn(
              "relative",
              // The drop line sits in the middle of the gap above or below this card.
              "data-[drop=before]:before:absolute data-[drop=before]:before:inset-x-0 data-[drop=before]:before:-top-1.25 data-[drop=before]:before:h-0.5 data-[drop=before]:before:rounded-full data-[drop=before]:before:bg-primary",
              "data-[drop=after]:after:absolute data-[drop=after]:after:inset-x-0 data-[drop=after]:after:-bottom-1.25 data-[drop=after]:after:h-0.5 data-[drop=after]:after:rounded-full data-[drop=after]:after:bg-primary",
            )}
          >
            {canMove
              ? React.cloneElement(item, {
                  "data-dragging": draggingId === id ? "" : undefined,
                  "aria-describedby": [item.props["aria-describedby"], hintId].filter(Boolean).join(" "),
                } as Partial<ItemProps>)
              : item}
          </div>
        )
      })}
    </div>
    {/* Outside the list: a role=list may only hold list items. */}
    <span id={hintId} className="sr-only">
      Press Alt with the up or down arrow to move this card.
    </span>
    <div role="status" className="sr-only">
      {announcement}
    </div>
    </>
  )
}

export { CardList }
export type { CardListProps }
