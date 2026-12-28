import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as React from "react"
import { describe, expect, it, vi } from "vitest"

import { Button } from "./button"
import { Modal } from "./modal"

const user = () => userEvent.setup({ delay: null })

describe("Modal", () => {
  it("renders nothing while closed, and a dialog named by its title when open", () => {
    const { rerender } = render(
      <Modal title="Archive case 4821" open={false}>
        Text
      </Modal>,
    )
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    rerender(
      <Modal title="Archive case 4821" open>
        Archiving removes this case from active queues.
      </Modal>,
    )
    const dialog = screen.getByRole("dialog", { name: "Archive case 4821" })
    expect(dialog).toHaveAttribute("data-variant", "confirmation")
    expect(dialog).toHaveAttribute("data-size", "small")
  })

  it("describes a confirmation by its text", () => {
    render(
      <Modal title="Archive case 4821" open>
        Archiving removes this case from active queues.
      </Modal>,
    )
    expect(screen.getByRole("dialog")).toHaveAccessibleDescription("Archiving removes this case from active queues.")
  })

  it("does not describe a transaction by its form", () => {
    render(
      <Modal title="Add rule" variant="transaction" open>
        <label>
          Name <input />
        </label>
      </Modal>,
    )
    expect(screen.getByRole("dialog")).not.toHaveAccessibleDescription()
  })

  describe("variants", () => {
    it("a confirmation has no Close icon", () => {
      render(
        <Modal title="Archive" open confirm={{ label: "Archive" }}>
          Text
        </Modal>,
      )
      expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument()
    })

    it.each(["passive", "transaction"] as const)("a %s modal has a Close icon", (variant) => {
      render(
        <Modal title="Details" variant={variant} open>
          Text
        </Modal>,
      )
      expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument()
    })

    it("a passive modal has one Dismiss action", () => {
      render(
        <Modal title="History" variant="passive" size="medium" open>
          Text
        </Modal>,
      )
      expect(screen.getByRole("dialog")).toHaveAttribute("data-size", "medium")
      expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual(["", "Dismiss"])
    })

    it("takes the three sizes", () => {
      const { rerender } = render(
        <Modal title="A" variant="transaction" size="large" open>
          x
        </Modal>,
      )
      expect(screen.getByRole("dialog")).toHaveAttribute("data-size", "large")
      rerender(
        <Modal title="A" variant="transaction" size="medium" open>
          x
        </Modal>,
      )
      expect(screen.getByRole("dialog")).toHaveAttribute("data-size", "medium")
    })

    it("takes another Close label", () => {
      render(
        <Modal title="Detalles" variant="passive" closeLabel="Cerrar" open>
          x
        </Modal>,
      )
      expect(screen.getByRole("button", { name: "Cerrar" })).toBeInTheDocument()
    })
  })

  describe("dismissing", () => {
    function Harness({ onOpenChange }: { onOpenChange?: (open: boolean) => void }) {
      const [open, setOpen] = React.useState(false)
      return (
        <>
          <Button
            onClick={() => {
              setOpen(true)
            }}
          >
            Open
          </Button>
          <Modal
            title="Archive case 4821"
            variant="transaction"
            open={open}
            onOpenChange={(next) => {
              setOpen(next)
              onOpenChange?.(next)
            }}
            confirm={{ label: "Save" }}
          >
            Body
          </Modal>
        </>
      )
    }

    it("closes with Esc, and returns focus to the button that opened it", async () => {
      const u = user()
      render(<Harness />)
      await u.click(screen.getByRole("button", { name: "Open" }))
      await screen.findByRole("dialog")
      await u.keyboard("{Escape}")
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
      expect(screen.getByRole("button", { name: "Open" })).toHaveFocus()
    })

    it("closes with the Close icon", async () => {
      const u = user()
      render(<Harness />)
      await u.click(screen.getByRole("button", { name: "Open" }))
      await u.click(await screen.findByRole("button", { name: "Close" }))
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })

    it("closes with Cancel, and runs its handler first", async () => {
      const u = user()
      const onCancel = vi.fn()
      render(
        <Modal title="T" defaultOpen cancel={{ onClick: onCancel }} confirm={{ label: "Save" }}>
          x
        </Modal>,
      )
      await u.click(screen.getByRole("button", { name: "Cancel" }))
      expect(onCancel).toHaveBeenCalledTimes(1)
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })

    it("closes with a click on the scrim", async () => {
      const u = user()
      const onOpenChange = vi.fn()
      render(<Harness onOpenChange={onOpenChange} />)
      await u.click(screen.getByRole("button", { name: "Open" }))
      await screen.findByRole("dialog")
      onOpenChange.mockClear()
      await u.click(document.querySelector("[data-slot=modal]")!.parentElement!)
      expect(onOpenChange).toHaveBeenCalledWith(false)
    })

    it("keeps the page behind it inert", async () => {
      const u = user()
      render(<Harness />)
      await u.click(screen.getByRole("button", { name: "Open" }))
      await screen.findByRole("dialog")
      expect(screen.queryByRole("button", { name: "Open" })).not.toBeInTheDocument() // hidden from the accessibility tree
    })

    it("keeps focus inside while it is open", async () => {
      const u = user()
      render(<Harness />)
      await u.click(screen.getByRole("button", { name: "Open" }))
      const dialog = await screen.findByRole("dialog")
      for (let i = 0; i < 6; i++) {
        await u.tab()
        expect(dialog).toContainElement(document.activeElement as HTMLElement)
      }
    })
  })

  describe("footer", () => {
    it("runs confirm without closing the modal", async () => {
      const u = user()
      const onClick = vi.fn()
      render(
        <Modal title="T" defaultOpen confirm={{ label: "Archive", onClick }}>
          x
        </Modal>,
      )
      await u.click(screen.getByRole("button", { name: "Archive" }))
      expect(onClick).toHaveBeenCalledTimes(1)
      expect(screen.getByRole("dialog")).toBeInTheDocument()
    })

    it("puts Cancel before the confirming action, which is last", () => {
      render(
        <Modal title="T" defaultOpen confirm={{ label: "Save" }}>
          x
        </Modal>,
      )
      expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual(["Cancel", "Save"])
    })

    it("takes another Cancel label, or none", () => {
      const { rerender } = render(
        <Modal title="T" defaultOpen cancel={{ label: "Keep editing" }} confirm={{ label: "Save" }}>
          x
        </Modal>,
      )
      expect(screen.getByRole("button", { name: "Keep editing" })).toBeInTheDocument()
      rerender(
        <Modal title="T" defaultOpen cancel={false} confirm={{ label: "Save" }}>
          x
        </Modal>,
      )
      expect(screen.queryByRole("button", { name: /Cancel|Keep editing/ })).not.toBeInTheDocument()
    })

    it("swaps the primary for a destructive button", () => {
      render(
        <Modal title="Delete rule" defaultOpen destructive confirm={{ label: "Delete" }}>
          x
        </Modal>,
      )
      expect(screen.getByRole("button", { name: "Delete" })).toHaveAttribute("data-variant", "destructive")
    })

    it("can be disabled or loading", () => {
      const { rerender } = render(
        <Modal title="T" defaultOpen confirm={{ label: "Save", disabled: true }}>
          x
        </Modal>,
      )
      expect(screen.getByRole("button", { name: "Save" })).toBeDisabled()
      rerender(
        <Modal title="T" defaultOpen confirm={{ label: "Save", loading: true }}>
          x
        </Modal>,
      )
      expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("aria-busy", "true")
    })

    it("shows left actions apart from the Cancel and confirm group", async () => {
      const u = user()
      const onClone = vi.fn()
      render(
        <Modal
          title="T"
          defaultOpen
          confirm={{ label: "Save" }}
          leftActions={
            <>
              <Button variant="tertiary" onClick={onClone}>
                Clone
              </Button>
              <Button variant="tertiary">Reset</Button>
            </>
          }
        >
          x
        </Modal>,
      )
      expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual(["Clone", "Reset", "Cancel", "Save"])
      await u.click(screen.getByRole("button", { name: "Clone" }))
      expect(onClone).toHaveBeenCalledTimes(1)
    })

    it("shows a help link", () => {
      render(
        <Modal
          title="T"
          defaultOpen
          helpLink={{ label: "Learn more", href: "/help/rules" }}
          confirm={{ label: "Save" }}
        >
          x
        </Modal>,
      )
      expect(screen.getByRole("link", { name: "Learn more" })).toHaveAttribute("href", "/help/rules")
    })

    it("shows an acknowledgement checkbox above the buttons, outside the scrolling body", async () => {
      const u = user()
      function Ack() {
        const [checked, setChecked] = React.useState(false)
        return (
          <Modal
            title="Delete rule"
            defaultOpen
            destructive
            acknowledgement={{
              label: "I understand this action cannot be undone.",
              checked,
              onCheckedChange: setChecked,
            }}
            confirm={{ label: "Delete", disabled: !checked }}
          >
            Body
          </Modal>
        )
      }
      render(<Ack />)
      const checkbox = screen.getByRole("checkbox", { name: /I understand this action cannot be undone/ })
      expect(document.querySelector("[data-slot=modal-body]")).not.toContainElement(checkbox)
      expect(screen.getByRole("button", { name: "Delete" })).toBeDisabled()
      await u.click(checkbox)
      expect(screen.getByRole("button", { name: "Delete" })).toBeEnabled()
    })
  })

  describe("Back", () => {
    it("has no Back link unless asked", () => {
      render(
        <Modal title="T" variant="transaction" defaultOpen>
          x
        </Modal>,
      )
      expect(screen.queryByRole("button", { name: "Back" })).not.toBeInTheDocument()
    })

    it("shows a Back link before the Close icon, and runs onBack without closing", async () => {
      const u = user()
      const onBack = vi.fn()
      render(
        <Modal title="Edit rule" variant="transaction" size="medium" defaultOpen onBack={onBack}>
          x
        </Modal>,
      )
      expect(
        screen
          .getAllByRole("button")
          .slice(0, 2)
          .map((b) => b.textContent),
      ).toEqual(["Back", ""])
      await u.click(screen.getByRole("button", { name: "Back" }))
      expect(onBack).toHaveBeenCalledTimes(1)
      expect(screen.getByRole("dialog")).toBeInTheDocument()
    })

    it("takes another Back label", () => {
      render(
        <Modal title="T" variant="transaction" defaultOpen onBack={() => {}} backLabel="Atrás">
          x
        </Modal>,
      )
      expect(screen.getByRole("button", { name: "Atrás" })).toBeInTheDocument()
    })
  })

  describe("stacking", () => {
    function Stack() {
      const [second, setSecond] = React.useState(false)
      return (
        <Modal title="Edit rule" variant="transaction" size="large" defaultOpen>
          <Button onClick={() => setSecond(true)}>Delete rule</Button>
          <Modal
            title="Delete rule Block RDP"
            destructive
            open={second}
            onOpenChange={setSecond}
            confirm={{ label: "Delete", onClick: () => setSecond(false) }}
          >
            This rule will be permanently deleted.
          </Modal>
        </Modal>
      )
    }

    it("opens a small modal over a large one, and Esc closes only the top one", async () => {
      const u = user()
      render(<Stack />)
      await u.click(screen.getByRole("button", { name: "Delete rule" }))
      expect(await screen.findByRole("dialog", { name: "Delete rule Block RDP" })).toBeInTheDocument()
      expect(screen.getByRole("dialog", { name: "Edit rule", hidden: true })).toBeInTheDocument()
      await u.keyboard("{Escape}")
      expect(screen.queryByRole("dialog", { name: "Delete rule Block RDP" })).not.toBeInTheDocument()
      expect(screen.getByRole("dialog", { name: "Edit rule" })).toBeInTheDocument()
    })

    it("keeps the first modal's state while the second is open", async () => {
      const u = user()
      function WithField() {
        const [second, setSecond] = React.useState(false)
        return (
          <Modal title="Edit rule" variant="transaction" size="large" defaultOpen>
            <input aria-label="Name" />
            <Button onClick={() => setSecond(true)}>Delete rule</Button>
            <Modal title="Delete rule" open={second} onOpenChange={setSecond} confirm={{ label: "Delete" }}>
              Sure?
            </Modal>
          </Modal>
        )
      }
      render(<WithField />)
      await u.type(screen.getByRole("textbox", { name: "Name" }), "Block RDP")
      await u.click(screen.getByRole("button", { name: "Delete rule" }))
      await screen.findByRole("dialog", { name: "Delete rule" })
      await u.click(screen.getByRole("button", { name: "Cancel" }))
      expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Block RDP")
    })
  })

  it("passes a className to the panel", () => {
    render(
      <Modal title="T" defaultOpen className="max-w-lg">
        x
      </Modal>,
    )
    expect(screen.getByRole("dialog")).toHaveClass("max-w-lg")
  })
})
