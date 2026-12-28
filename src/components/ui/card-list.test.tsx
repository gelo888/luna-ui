import { createEvent, fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, it, vi } from "vitest"

import { Card } from "./card"
import { CardList } from "./card-list"

function Prompts({ onReorder = () => {}, moveIcon = true }: { onReorder?: (ids: string[]) => void; moveIcon?: boolean }) {
  const [order, setOrder] = useState(["a", "b", "c"])
  return (
    <CardList
      aria-label="Prompts"
      onReorder={(ids) => {
        setOrder(ids)
        onReorder(ids)
      }}
    >
      {order.map((id) => (
        <Card key={id} id={id} variant="list-card" moveIcon={moveIcon} title={`Prompt ${id.toUpperCase()}`} />
      ))}
    </CardList>
  )
}

const titles = () => within(screen.getByRole("list", { name: "Prompts" })).getAllByRole("listitem").map((li) => li.textContent)
const item = (id: string) => document.querySelector<HTMLElement>(`[data-card-id=${id}]`)!
const dataTransfer = { setData: vi.fn(), effectAllowed: "" }

// jsdom has no layout, so every box is at 0,0 with no height: clientY above 0 is "after", below is "before".
// It also ignores `clientY` on drag events, so it is set by hand.
const dragOver = (over: string, side: "before" | "after") => {
  const event = createEvent.dragOver(item(over), { dataTransfer })
  Object.defineProperty(event, "clientY", { value: side === "after" ? 1 : -1 })
  fireEvent(item(over), event)
}

const drag = (from: string, over: string, side: "before" | "after") => {
  fireEvent.dragStart(item(from), { dataTransfer })
  dragOver(over, side)
  fireEvent.drop(item(over), { dataTransfer })
  fireEvent.dragEnd(item(from))
}

describe("CardList", () => {
  it("is a list of its cards", () => {
    render(<Prompts />)
    expect(titles()).toEqual(["Prompt A", "Prompt B", "Prompt C"])
  })

  it("makes only cards with an id and a move icon draggable", () => {
    const { unmount } = render(<Prompts />)
    expect(item("a")).toHaveAttribute("draggable", "true")
    unmount()
    render(<Prompts moveIcon={false} />)
    expect(item("a")).not.toHaveAttribute("draggable")
  })

  it("is not reorderable without onReorder", () => {
    render(
      <CardList aria-label="Prompts">
        <Card id="a" variant="list-card" moveIcon title="Prompt A" />
      </CardList>,
    )
    expect(item("a")).not.toHaveAttribute("draggable")
  })

  it("moves a dragged card after the one it is dropped on", () => {
    const onReorder = vi.fn()
    render(<Prompts onReorder={onReorder} />)
    drag("a", "c", "after")
    expect(onReorder).toHaveBeenCalledWith(["b", "c", "a"])
    expect(titles()).toEqual(["Prompt B", "Prompt C", "Prompt A"])
  })

  it("moves a dragged card before the one it is dropped on", () => {
    const onReorder = vi.fn()
    render(<Prompts onReorder={onReorder} />)
    drag("c", "a", "before")
    expect(onReorder).toHaveBeenCalledWith(["c", "a", "b"])
  })

  it("does not reorder when a card is dropped where it already is", () => {
    const onReorder = vi.fn()
    render(<Prompts onReorder={onReorder} />)
    drag("b", "a", "after")
    drag("b", "c", "before")
    drag("b", "b", "after")
    expect(onReorder).not.toHaveBeenCalled()
  })

  it("marks the dragged card and shows where it will land", () => {
    render(<Prompts />)
    fireEvent.dragStart(item("a"), { dataTransfer })
    expect(item("a").querySelector("[data-slot=card]")).toHaveAttribute("data-dragging")
    dragOver("c", "after")
    expect(item("c")).toHaveAttribute("data-drop", "after")
    fireEvent.dragEnd(item("a"))
    expect(item("a").querySelector("[data-slot=card]")).not.toHaveAttribute("data-dragging")
    expect(item("c")).not.toHaveAttribute("data-drop")
  })

  it("moves the focused card with Alt and the arrow keys, keeps focus on it, and announces it", async () => {
    const onReorder = vi.fn()
    render(<Prompts onReorder={onReorder} />)
    screen.getByRole("button", { name: "Prompt B" }).focus()
    await userEvent.keyboard("{Alt>}{ArrowUp}{/Alt}")
    expect(onReorder).toHaveBeenLastCalledWith(["b", "a", "c"])
    expect(titles()).toEqual(["Prompt B", "Prompt A", "Prompt C"])
    expect(screen.getByRole("button", { name: "Prompt B" })).toHaveFocus()
    expect(screen.getByRole("status")).toHaveTextContent('"Prompt B" moved to position 1 of 3')
    await userEvent.keyboard("{Alt>}{ArrowDown}{ArrowDown}{/Alt}")
    expect(titles()).toEqual(["Prompt A", "Prompt C", "Prompt B"])
    expect(screen.getByRole("button", { name: "Prompt B" })).toHaveFocus()
  })

  it("does nothing at the ends of the list or without Alt", async () => {
    const onReorder = vi.fn()
    render(<Prompts onReorder={onReorder} />)
    screen.getByRole("button", { name: "Prompt A" }).focus()
    await userEvent.keyboard("{Alt>}{ArrowUp}{/Alt}")
    await userEvent.keyboard("{ArrowDown}")
    expect(onReorder).not.toHaveBeenCalled()
  })

  it("tells assistive technology how to reorder", () => {
    render(<Prompts />)
    expect(screen.getByRole("button", { name: "Prompt A" })).toHaveAccessibleDescription(/Alt with the up or down arrow/)
  })
})
