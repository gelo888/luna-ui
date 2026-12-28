import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Toaster, toast } from "./toast"

const user = () => userEvent.setup({ delay: null })
const raise = (fn: () => void) => act(() => void fn())
const advance = (ms: number) => act(() => void vi.advanceTimersByTime(ms))
const toasts = () => [...document.querySelectorAll("[data-slot=toast]")]
const visible = () => toasts().filter((el) => !el.hasAttribute("data-limited"))

beforeEach(() => {
  render(<Toaster />)
})

afterEach(() => {
  raise(() => toast.dismiss())
  vi.useRealTimers()
})

describe("toast", () => {
  it("shows a title and a description, and names the region", () => {
    raise(() => toast.success("Settings saved", { description: "Your policy is now active." }))
    expect(screen.getByText("Settings saved")).toBeInTheDocument()
    expect(screen.getByText("Your policy is now active.")).toBeInTheDocument()
    expect(screen.getByRole("region", { name: "Notifications" })).toBeInTheDocument()
  })

  it("is a success, info or error toast, with an icon hidden from assistive technology", () => {
    raise(() => {
      toast.success("Saved")
      toast.info("Heads up")
      toast.error("Couldn't save")
    })
    expect(toasts().map((el) => el.getAttribute("data-type"))).toEqual(["error", "info", "success"])
    for (const el of toasts()) expect(el.querySelector("svg")?.closest("[aria-hidden]")).not.toBeNull()
  })

  it("puts the newest on top", () => {
    raise(() => {
      toast.info("First")
      toast.info("Second")
    })
    expect(toasts().map((el) => el.textContent)).toEqual([
      expect.stringContaining("Second"),
      expect.stringContaining("First"),
    ])
  })

  describe("dismissing", () => {
    it("lets a success or information toast dismiss itself after 3 seconds", () => {
      vi.useFakeTimers()
      raise(() => toast.success("Saved"))
      advance(2900)
      expect(screen.getByText("Saved")).toBeInTheDocument()
      advance(200)
      expect(screen.queryByText("Saved")).not.toBeInTheDocument()
    })

    it("never dismisses an error by itself", () => {
      vi.useFakeTimers()
      raise(() => toast.error("Couldn't save changes"))
      advance(60_000)
      expect(screen.getAllByText("Couldn't save changes").length).toBeGreaterThan(0)
    })

    it("keeps a persistent toast until it is dismissed", () => {
      vi.useFakeTimers()
      raise(() => toast.info("A new version is available", { persistent: true }))
      advance(60_000)
      expect(screen.getByText("A new version is available")).toBeInTheDocument()
    })

    it("has a dismiss button named Dismiss on every toast", async () => {
      raise(() => toast.error("Couldn't save changes"))
      // An error toast is hidden from the accessibility tree until it has focus (Base UI announces it in an alert).
      await user().click(screen.getByLabelText("Dismiss"))
      expect(toasts()).toHaveLength(0)
    })

    it("closes a focused toast with Escape", async () => {
      raise(() => toast.info("Heads up", { persistent: true }))
      act(() => (toasts()[0] as HTMLElement).focus())
      await user().keyboard("{Escape}")
      expect(toasts()).toHaveLength(0)
    })

    it("closes one toast by id, or all of them", () => {
      raise(() => {
        toast.info("One", { id: "one", persistent: true })
        toast.info("Two", { persistent: true })
      })
      raise(() => toast.dismiss("one"))
      expect(toasts().map((el) => el.textContent)).toEqual([expect.stringContaining("Two")])
      raise(() => toast.dismiss())
      expect(toasts()).toHaveLength(0)
    })

    it("pauses the timer while the pointer is over the toasts", () => {
      vi.useFakeTimers()
      raise(() => toast.success("Saved"))
      const viewport = screen.getByRole("region", { name: "Notifications" })
      fireEvent.mouseEnter(viewport)
      advance(10_000)
      expect(screen.getByText("Saved")).toBeInTheDocument()
      fireEvent.mouseLeave(viewport)
      advance(3100)
      expect(screen.queryByText("Saved")).not.toBeInTheDocument()
    })
  })

  describe("the action button", () => {
    it("runs its onClick and closes the toast", async () => {
      const onClick = vi.fn()
      raise(() =>
        toast.info("A new version is available", { persistent: true, action: { label: "Update now", onClick } }),
      )
      await user().click(screen.getByRole("button", { name: "Update now" }))
      expect(onClick).toHaveBeenCalledTimes(1)
      expect(toasts()).toHaveLength(0)
    })

    it("is not drawn without an action", () => {
      raise(() => toast.success("Saved"))
      expect(screen.getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual(["Dismiss"])
    })
  })

  describe("errors", () => {
    it("are announced at once, as an alert", () => {
      raise(() => toast.error("Couldn't save changes"))
      expect(screen.getByRole("alert")).toHaveTextContent("Couldn't save changes")
    })

    it("show one toast when the same failure repeats", () => {
      raise(() => {
        toast.error("Couldn't save changes", { description: "The server did not answer." })
        toast.error("Couldn't save changes", { description: "The server did not answer." })
      })
      expect(toasts()).toHaveLength(1)
      raise(() => toast.error("Couldn't save changes", { description: "Another reason." }))
      expect(toasts()).toHaveLength(2)
    })
  })

  it("shows three at most, and hides the oldest from the fourth on", () => {
    raise(() => {
      for (const n of [1, 2, 3, 4]) toast.info(`Toast ${n}`, { persistent: true })
    })
    expect(visible().map((el) => el.textContent)).toEqual([
      expect.stringContaining("Toast 4"),
      expect.stringContaining("Toast 3"),
      expect.stringContaining("Toast 2"),
    ])
  })

  it("takes translated labels", () => {
    cleanup()
    render(<Toaster label="Notificaciones" dismissLabel="Descartar" />)
    raise(() => toast.info("Hola", { persistent: true }))
    expect(screen.getByRole("region", { name: "Notificaciones" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Descartar" })).toBeInTheDocument()
  })
})
