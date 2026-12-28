import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Chip } from "./chip"

describe("Chip", () => {
  describe("a plain label", () => {
    it("is not a control, not in the tab order and shows no selected state", () => {
      render(<Chip>Priority</Chip>)
      expect(screen.getByText("Priority")).toBeInTheDocument()
      expect(screen.queryByRole("button")).not.toBeInTheDocument()
      expect(screen.queryByRole("checkbox")).not.toBeInTheDocument()
    })

    it("shows a count after the label", () => {
      render(<Chip count={2}>Priority</Chip>)
      expect(screen.getByText("Priority (2)")).toBeInTheDocument()
    })

    it("is the filter variant at the default size", () => {
      render(<Chip>Priority</Chip>)
      const chip = document.querySelector("[data-slot=chip]")
      expect(chip).toHaveAttribute("data-variant", "filter")
      expect(chip).toHaveAttribute("data-size", "default")
    })

    it("takes the small size on a filter or category chip only", () => {
      render(
        <>
          <Chip size="small">Filter</Chip>
          <Chip variant="category" tone={2} size="small">
            Category
          </Chip>
          <Chip variant="status" tone="info">
            Status
          </Chip>
        </>,
      )
      const sizes = [...document.querySelectorAll("[data-slot=chip]")].map((el) => el.getAttribute("data-size"))
      expect(sizes).toEqual(["small", "small", "default"])
    })
  })

  describe("as a toggle", () => {
    it("is a checkbox named by its label and count", () => {
      render(
        <Chip selected={false} onSelectedChange={() => {}} count={3}>
          Priority
        </Chip>,
      )
      expect(screen.getByRole("checkbox", { name: "Priority (3)" })).toHaveAttribute("aria-checked", "false")
    })

    it("reports each change and follows a controlled value", async () => {
      const onSelectedChange = vi.fn()
      const { rerender } = render(
        <Chip selected={false} onSelectedChange={onSelectedChange}>
          Priority
        </Chip>,
      )
      await userEvent.click(screen.getByRole("checkbox"))
      expect(onSelectedChange).toHaveBeenCalledWith(true)
      expect(screen.getByRole("checkbox")).toHaveAttribute("aria-checked", "false")
      rerender(
        <Chip selected onSelectedChange={onSelectedChange}>
          Priority
        </Chip>,
      )
      expect(screen.getByRole("checkbox")).toHaveAttribute("aria-checked", "true")
      await userEvent.click(screen.getByRole("checkbox"))
      expect(onSelectedChange).toHaveBeenLastCalledWith(false)
    })

    it("keeps its own state when only a default is given, and toggles with the keyboard", async () => {
      render(<Chip defaultSelected>Priority</Chip>)
      const chip = screen.getByRole("checkbox")
      expect(chip).toHaveAttribute("aria-checked", "true")
      chip.focus()
      await userEvent.keyboard(" ")
      expect(chip).toHaveAttribute("aria-checked", "false")
      await userEvent.keyboard("{Enter}")
      expect(chip).toHaveAttribute("aria-checked", "true")
    })

    it("does nothing when disabled", async () => {
      const onSelectedChange = vi.fn()
      render(
        <Chip selected={false} onSelectedChange={onSelectedChange} disabled>
          Priority
        </Chip>,
      )
      expect(screen.getByRole("checkbox")).toBeDisabled()
      await userEvent.click(screen.getByRole("checkbox"))
      expect(onSelectedChange).not.toHaveBeenCalled()
    })
  })

  describe("dismissing", () => {
    it("has its own button, named for what it removes", async () => {
      const onDismiss = vi.fn()
      render(
        <Chip onDismiss={onDismiss} dismissLabel="Remove filter: Priority">
          Priority
        </Chip>,
      )
      await userEvent.click(screen.getByRole("button", { name: "Remove filter: Priority" }))
      expect(onDismiss).toHaveBeenCalledTimes(1)
    })

    it("leaves the label static when it is not a toggle", () => {
      render(
        <Chip onDismiss={() => {}} dismissLabel="Remove">
          Priority
        </Chip>,
      )
      expect(screen.queryByRole("checkbox")).not.toBeInTheDocument()
      expect(screen.getAllByRole("button")).toHaveLength(1)
    })

    it("sits beside the toggle as a second button, not inside it", async () => {
      const onDismiss = vi.fn()
      const onSelectedChange = vi.fn()
      render(
        <Chip selected={false} onSelectedChange={onSelectedChange} onDismiss={onDismiss} dismissLabel="Remove">
          Priority
        </Chip>,
      )
      const toggle = screen.getByRole("checkbox")
      const remove = screen.getByRole("button", { name: "Remove" })
      expect(toggle).not.toContainElement(remove)
      await userEvent.click(remove)
      expect(onDismiss).toHaveBeenCalled()
      expect(onSelectedChange).not.toHaveBeenCalled()
    })

    it("turns both buttons off when disabled", () => {
      render(
        <Chip selected={false} onSelectedChange={() => {}} onDismiss={() => {}} dismissLabel="Remove" disabled>
          Priority
        </Chip>,
      )
      expect(screen.getByRole("checkbox")).toBeDisabled()
      expect(screen.getByRole("button", { name: "Remove" })).toBeDisabled()
    })

    it("tabs through the toggle, then the dismiss button", async () => {
      render(
        <Chip selected={false} onSelectedChange={() => {}} onDismiss={() => {}} dismissLabel="Remove">
          Priority
        </Chip>,
      )
      await userEvent.tab()
      expect(screen.getByRole("checkbox")).toHaveFocus()
      await userEvent.tab()
      expect(screen.getByRole("button", { name: "Remove" })).toHaveFocus()
    })
  })

  describe("error", () => {
    it("is marked on a filter chip", () => {
      render(<Chip error>Priority</Chip>)
      expect(document.querySelector("[data-slot=chip]")).toHaveAttribute("data-error")
    })
  })

  describe("category, status and severity", () => {
    it("carry the tone and the label, and are static by default", () => {
      render(
        <>
          <Chip variant="category" tone={7}>
            Category 7
          </Chip>
          <Chip variant="status" tone="warning">
            Warning
          </Chip>
          <Chip variant="severity" tone="critical">
            Critical
          </Chip>
        </>,
      )
      const chips = [...document.querySelectorAll("[data-slot=chip]")]
      expect(chips.map((el) => el.getAttribute("data-tone"))).toEqual(["7", "warning", "critical"])
      expect(screen.queryByRole("button")).not.toBeInTheDocument()
    })

    it("draws a severity shape that is hidden from assistive technology", () => {
      render(
        <Chip variant="severity" tone="high">
          High
        </Chip>,
      )
      const svg = document.querySelector("svg")
      expect(svg?.closest("[aria-hidden]")).not.toBeNull()
      expect(svg?.querySelector("polygon")).not.toBeNull()
    })

    it("draws Info as a circle and the others with 6, 5, 4 and 3 corners", () => {
      const corners = (tone: "critical" | "high" | "medium" | "low" | "info") => {
        const { container, unmount } = render(
          <Chip variant="severity" tone={tone}>
            {tone}
          </Chip>,
        )
        const polygon = container.querySelector("polygon")
        const n = polygon
          ? polygon.getAttribute("points")!.split(" ").length
          : container.querySelector("circle")
            ? 0
            : -1
        unmount()
        return n
      }
      expect(["critical", "high", "medium", "low", "info"].map((t) => corners(t as never))).toEqual([6, 5, 4, 3, 0])
    })

    it("can be a toggle and can be dismissed, as any chip can", async () => {
      const onDismiss = vi.fn()
      render(
        <Chip
          variant="status"
          tone="success"
          selected={false}
          onSelectedChange={() => {}}
          onDismiss={onDismiss}
          dismissLabel="Remove"
        >
          Success
        </Chip>,
      )
      expect(screen.getByRole("checkbox", { name: "Success" })).toBeInTheDocument()
      await userEvent.click(screen.getByRole("button", { name: "Remove" }))
      expect(onDismiss).toHaveBeenCalled()
    })
  })

  describe("score", () => {
    it("is a static pill with the number as its label", () => {
      render(
        <Chip variant="score" tone="critical">
          10.0
        </Chip>,
      )
      expect(screen.getByText("10.0")).toHaveAttribute("data-variant", "score")
      expect(screen.queryByRole("checkbox")).not.toBeInTheDocument()
    })

    it("can be a toggle", async () => {
      const onSelectedChange = vi.fn()
      render(
        <Chip variant="score" tone="minimal" selected={false} onSelectedChange={onSelectedChange}>
          1.2
        </Chip>,
      )
      await userEvent.click(screen.getByRole("checkbox", { name: "1.2" }))
      expect(onSelectedChange).toHaveBeenCalledWith(true)
    })
  })

  it("passes a className to the chip", () => {
    render(<Chip className="ml-4">Priority</Chip>)
    expect(document.querySelector("[data-slot=chip]")).toHaveClass("ml-4")
  })
})
