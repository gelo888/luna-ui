import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Button } from "./button"

describe("Button", () => {
  it("renders a primary, default-size button by default", () => {
    render(<Button>Save</Button>)
    const button = screen.getByRole("button", { name: "Save" })
    expect(button).toHaveAttribute("data-variant", "primary")
    expect(button).toHaveAttribute("data-size", "default")
  })

  it("calls onClick", async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Save</Button>)
    await userEvent.click(screen.getByRole("button", { name: "Save" }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it("ignores clicks and is not focusable when disabled", async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    )
    const button = screen.getByRole("button", { name: "Save" })
    await userEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
    expect(button).toBeDisabled()
  })

  it("stays focusable when disabled with focusableWhenDisabled", async () => {
    const onClick = vi.fn()
    render(
      <Button disabled focusableWhenDisabled onClick={onClick}>
        Save
      </Button>,
    )
    const button = screen.getByRole("button", { name: "Save" })
    await userEvent.tab()
    expect(button).toHaveFocus()
    await userEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  describe("loading", () => {
    it("is busy, keeps its accessible name and ignores clicks", async () => {
      const onClick = vi.fn()
      render(
        <Button loading onClick={onClick}>
          Save
        </Button>,
      )
      const button = screen.getByRole("button", { name: "Save" })
      expect(button).toHaveAttribute("aria-busy", "true")
      await userEvent.click(button)
      expect(onClick).not.toHaveBeenCalled()
    })

    it("keeps keyboard focus so it is not lost mid-action", async () => {
      render(<Button loading>Save</Button>)
      await userEvent.tab()
      expect(screen.getByRole("button", { name: "Save" })).toHaveFocus()
    })

    it("works on destructive buttons too", () => {
      render(
        <Button variant="destructive" loading>
          Delete
        </Button>,
      )
      expect(screen.getByRole("button", { name: "Delete" })).toHaveAttribute("aria-busy", "true")
    })
  })

  it("adds a dropdown chevron for text buttons only", () => {
    const { container, rerender } = render(<Button dropdown>Actions</Button>)
    expect(container.querySelector("[data-slot=dropdown-indicator]")).toBeInTheDocument()

    rerender(
      <Button variant="icon" dropdown aria-label="Actions">
        +
      </Button>,
    )
    expect(container.querySelector("[data-slot=dropdown-indicator]")).not.toBeInTheDocument()
  })

  it("names an icon button by its aria-label", () => {
    render(
      <Button variant="icon" aria-label="Add item">
        +
      </Button>,
    )
    expect(screen.getByRole("button", { name: "Add item" })).toHaveAttribute("data-variant", "icon")
  })

  it("merges a custom className", () => {
    render(<Button className="w-full">Save</Button>)
    expect(screen.getByRole("button", { name: "Save" })).toHaveClass("w-full")
  })
})
