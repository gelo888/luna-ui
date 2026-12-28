import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Button } from "./button"
import { Tooltip } from "./tooltip"

function Delete(props: Partial<React.ComponentProps<typeof Tooltip>>) {
  return (
    <Tooltip content="Delete item" {...props}>
      <Button variant="icon" aria-label="Delete">
        x
      </Button>
    </Tooltip>
  )
}

describe("Tooltip", () => {
  it("is closed until the trigger is hovered", () => {
    render(<Delete />)
    expect(screen.queryByText("Delete item")).not.toBeInTheDocument()
  })

  it("opens after a delay on hover, with role tooltip, and describes the trigger", async () => {
    render(<Delete />)
    const trigger = screen.getByRole("button", { name: "Delete" })
    await userEvent.hover(trigger)
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
    const tooltip = await screen.findByRole("tooltip")
    expect(tooltip).toHaveTextContent("Delete item")
    expect(trigger).toHaveAccessibleDescription("Delete item")
  })

  it("keeps the trigger's own accessible name", async () => {
    render(<Delete defaultOpen />)
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument()
  })

  it("closes after the pointer leaves", async () => {
    render(<Delete />)
    await userEvent.hover(screen.getByRole("button", { name: "Delete" }))
    await screen.findByRole("tooltip")
    await userEvent.unhover(screen.getByRole("button", { name: "Delete" }))
    await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument())
  })

  it("opens at once on keyboard focus and closes on blur", async () => {
    render(<Delete />)
    await userEvent.tab()
    expect(screen.getByRole("button", { name: "Delete" })).toHaveFocus()
    expect(await screen.findByRole("tooltip", {}, { timeout: 100 })).toHaveTextContent("Delete item")
    await userEvent.tab()
    await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument())
  })

  it("closes with Escape", async () => {
    render(<Delete />)
    await userEvent.tab()
    await screen.findByRole("tooltip")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument())
  })

  it("stays open while the pointer is on the tooltip", async () => {
    render(<Delete />)
    await userEvent.hover(screen.getByRole("button", { name: "Delete" }))
    const tooltip = await screen.findByRole("tooltip")
    await userEvent.unhover(screen.getByRole("button", { name: "Delete" }))
    await userEvent.hover(tooltip)
    await new Promise((resolve) => setTimeout(resolve, 250))
    expect(screen.getByRole("tooltip")).toBeInTheDocument()
  })

  it("does not open when disabled", async () => {
    render(<Delete disabled />)
    await userEvent.hover(screen.getByRole("button", { name: "Delete" }))
    await new Promise((resolve) => setTimeout(resolve, 450))
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
  })

  it("reports open changes", async () => {
    const onOpenChange = vi.fn()
    render(<Delete onOpenChange={onOpenChange} />)
    await userEvent.tab()
    await screen.findByRole("tooltip")
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything())
  })

  it("is placed on the requested side", async () => {
    render(<Delete defaultOpen side="bottom" />)
    expect(await screen.findByRole("tooltip")).toHaveAttribute("data-side", "bottom")
  })
})
