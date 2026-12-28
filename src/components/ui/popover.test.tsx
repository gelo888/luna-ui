import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Popover } from "./popover"

describe("Popover", () => {
  it("is a closed button named by its label, with aria-haspopup=dialog", () => {
    render(<Popover label="About severity">Text</Popover>)
    const trigger = screen.getByRole("button", { name: "About severity" })
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog")
    expect(trigger).toHaveAttribute("aria-expanded", "false")
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("opens on click, and the trigger controls the dialog", async () => {
    const user = userEvent.setup({ delay: null })
    render(<Popover label="About severity">Critical needs action today.</Popover>)
    const trigger = screen.getByRole("button", { name: "About severity" })
    await user.click(trigger)
    const dialog = await screen.findByRole("dialog")
    expect(dialog).toHaveTextContent("Critical needs action today.")
    expect(trigger).toHaveAttribute("aria-expanded", "true")
    expect(trigger).toHaveAttribute("aria-controls", dialog.id)
  })

  it("does not open on hover or on focus", async () => {
    const user = userEvent.setup({ delay: null })
    render(<Popover label="About severity">Text</Popover>)
    const trigger = screen.getByRole("button", { name: "About severity" })
    await user.hover(trigger)
    await user.tab()
    expect(trigger).toHaveFocus()
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("opens from the keyboard", async () => {
    const user = userEvent.setup({ delay: null })
    render(<Popover label="About severity">Text</Popover>)
    await user.tab()
    await user.keyboard("{Enter}")
    expect(await screen.findByRole("dialog")).toBeInTheDocument()
  })

  it("closes with Esc, with an outside click, and with the trigger", async () => {
    const user = userEvent.setup({ delay: null })
    render(
      <>
        <Popover label="About severity">Text</Popover>
        <button type="button">Elsewhere</button>
      </>,
    )
    const trigger = screen.getByRole("button", { name: "About severity" })

    await user.click(trigger)
    await screen.findByRole("dialog")
    await user.keyboard("{Escape}")
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()

    await user.click(trigger)
    await screen.findByRole("dialog")
    await user.click(screen.getByRole("button", { name: "Elsewhere" }))
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()

    await user.click(trigger)
    await screen.findByRole("dialog")
    await user.click(trigger)
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("keeps only one open at a time", async () => {
    const user = userEvent.setup({ delay: null })
    render(
      <>
        <Popover label="First">One</Popover>
        <Popover label="Second">Two</Popover>
      </>,
    )
    await user.click(screen.getByRole("button", { name: "First" }))
    await screen.findByRole("dialog")
    await user.click(screen.getByRole("button", { name: "Second" }))
    const dialogs = await screen.findAllByRole("dialog")
    expect(dialogs).toHaveLength(1)
    expect(dialogs[0]).toHaveTextContent("Two")
  })

  describe("content", () => {
    it("is named by its header, and shows the text under it", async () => {
      const user = userEvent.setup({ delay: null })
      render(
        <Popover label="About severity" title="Severity">
          How urgent a finding is.
        </Popover>,
      )
      await user.click(screen.getByRole("button", { name: "About severity" }))
      const dialog = await screen.findByRole("dialog", { name: "Severity" })
      expect(dialog).toHaveAccessibleDescription("How urgent a finding is.")
    })

    it("is named by the trigger's label when it has no header", async () => {
      const user = userEvent.setup({ delay: null })
      render(<Popover label="About severity">Text</Popover>)
      await user.click(screen.getByRole("button", { name: "About severity" }))
      expect(await screen.findByRole("dialog", { name: "About severity" })).toBeInTheDocument()
    })

    it("shows several headings with their text", async () => {
      const user = userEvent.setup({ delay: null })
      render(
        <Popover
          label="About scores"
          sections={[
            { title: "Critical", children: "Act today." },
            { title: "Low", children: "Review this month." },
          ]}
        />,
      )
      await user.click(screen.getByRole("button", { name: "About scores" }))
      const dialog = await screen.findByRole("dialog", { name: "About scores" })
      expect(dialog).toHaveTextContent("CriticalAct today.LowReview this month.")
    })

    it("holds other components, such as buttons", async () => {
      const user = userEvent.setup({ delay: null })
      render(
        <Popover label="Filters">
          <button type="button">Chip</button>
        </Popover>,
      )
      await user.click(screen.getByRole("button", { name: "Filters" }))
      expect(await screen.findByRole("button", { name: "Chip" })).toBeInTheDocument()
    })
  })

  describe("trigger", () => {
    it("takes another icon", () => {
      render(
        <Popover label="Help" icon={<svg data-testid="help" />}>
          Text
        </Popover>,
      )
      expect(screen.getByRole("button", { name: "Help" }).querySelector("[data-testid=help]")).not.toBeNull()
    })

    it("takes another element, and names it", async () => {
      const user = userEvent.setup({ delay: null })
      render(
        <Popover label="Learn more" trigger={<button type="button">Learn more</button>}>
          Text
        </Popover>,
      )
      await user.click(screen.getByRole("button", { name: "Learn more" }))
      expect(await screen.findByRole("dialog")).toBeInTheDocument()
    })
  })

  describe("hover label", () => {
    it("shows 'More info' after a pause on hover, separately from the panel", () => {
      vi.useFakeTimers()
      try {
        render(<Popover label="About severity">Text</Popover>)
        fireEvent.mouseEnter(screen.getByRole("button", { name: "About severity" }))
        fireEvent.mouseMove(screen.getByRole("button", { name: "About severity" }))
        vi.advanceTimersByTime(400)
        expect(screen.getByRole("tooltip")).toHaveTextContent("More info")
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
      } finally {
        vi.useRealTimers()
      }
    })

    it("can be turned off", () => {
      vi.useFakeTimers()
      try {
        render(
          <Popover label="About severity" tooltip={false}>
            Text
          </Popover>,
        )
        const trigger = screen.getByRole("button", { name: "About severity" })
        fireEvent.mouseEnter(trigger)
        fireEvent.mouseMove(trigger)
        vi.advanceTimersByTime(400)
        expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
      } finally {
        vi.useRealTimers()
      }
    })

    it("can be reworded", () => {
      vi.useFakeTimers()
      try {
        render(
          <Popover label="About severity" tooltip="Más información">
            Text
          </Popover>,
        )
        const trigger = screen.getByRole("button", { name: "About severity" })
        fireEvent.mouseEnter(trigger)
        fireEvent.mouseMove(trigger)
        vi.advanceTimersByTime(400)
        expect(screen.getByRole("tooltip")).toHaveTextContent("Más información")
      } finally {
        vi.useRealTimers()
      }
    })

    it("stays out of the way of the open panel", async () => {
      const user = userEvent.setup({ delay: null })
      render(<Popover label="About severity">Text</Popover>)
      await user.click(screen.getByRole("button", { name: "About severity" }))
      await screen.findByRole("dialog")
      // The pointer is still on the trigger after the click, and the label does not appear over the panel.
      await new Promise((resolve) => setTimeout(resolve, 400))
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
    })
  })

  it("can be controlled", async () => {
    const user = userEvent.setup({ delay: null })
    const onOpenChange = vi.fn()
    render(
      <Popover label="About severity" open={false} onOpenChange={onOpenChange}>
        Text
      </Popover>,
    )
    await user.click(screen.getByRole("button", { name: "About severity" }))
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything())
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })
})
