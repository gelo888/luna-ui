import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { ValidationMessage } from "./validation-message"

describe("ValidationMessage", () => {
  it("is an inline info message by default, and the icon is hidden from assistive technology", () => {
    render(<ValidationMessage>Use at least 8 characters</ValidationMessage>)
    const message = document.querySelector("[data-slot=validation-message]")
    expect(message).toHaveAttribute("data-variant", "inline")
    expect(message).toHaveAttribute("data-state", "info")
    expect(screen.getByText("Use at least 8 characters")).toBeInTheDocument()
    expect(message?.querySelector("svg")?.closest("[aria-hidden]")).not.toBeNull()
  })

  it("takes each of the four states", () => {
    render(
      <>
        <ValidationMessage state="info">Info</ValidationMessage>
        <ValidationMessage state="caution">Caution</ValidationMessage>
        <ValidationMessage state="error">Error</ValidationMessage>
        <ValidationMessage state="success">Success</ValidationMessage>
      </>,
    )
    const states = [...document.querySelectorAll("[data-slot=validation-message]")].map((el) =>
      el.getAttribute("data-state"),
    )
    expect(states).toEqual(["info", "caution", "error", "success"])
  })

  it("has no role of its own, and passes one through (an error that appears after an action is an alert)", () => {
    const { rerender } = render(<ValidationMessage state="error">Name is required</ValidationMessage>)
    expect(screen.queryByRole("alert")).not.toBeInTheDocument()
    rerender(
      <ValidationMessage state="error" role="alert">
        Name is required
      </ValidationMessage>,
    )
    expect(screen.getByRole("alert")).toHaveTextContent("Name is required")
  })

  it("can be linked to its field with aria-describedby", () => {
    render(
      <>
        <input aria-label="Name" aria-describedby="name-error" />
        <ValidationMessage id="name-error" state="error">
          Name is required
        </ValidationMessage>
      </>,
    )
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveAccessibleDescription("Name is required")
  })

  describe("sectional banner", () => {
    it("shows the first line and a list of things to fix", () => {
      render(
        <ValidationMessage
          variant="sectional"
          state="error"
          items={["Watchlist name is required.", "Severity must be selected."]}
        >
          2 fields need attention.
        </ValidationMessage>,
      )
      expect(screen.getByText("2 fields need attention.")).toBeInTheDocument()
      expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual([
        "Watchlist name is required.",
        "Severity must be selected.",
      ])
    })

    it("ends with one link, as a real link", () => {
      render(
        <ValidationMessage variant="sectional" link={{ label: "See affected endpoints", href: "/endpoints" }}>
          3 endpoints are out of date.
        </ValidationMessage>,
      )
      expect(screen.getByRole("link", { name: "See affected endpoints" })).toHaveAttribute("href", "/endpoints")
      expect(screen.getByText(/3 endpoints are out of date\./)).toBeInTheDocument()
    })

    it("shows a spinner in place of the icon while loading, and is announced as a status", () => {
      render(
        <ValidationMessage variant="sectional" loading>
          Loading policy settings…
        </ValidationMessage>,
      )
      const message = screen.getByRole("status")
      expect(message).toHaveTextContent("Loading policy settings…")
      expect(message).toHaveAttribute("aria-busy", "true")
      expect(message.querySelectorAll("svg")).toHaveLength(1)
      expect(message.querySelector("svg circle")).not.toBeNull()
    })
  })

  it("loads only as an info sectional banner", () => {
    render(
      <>
        <ValidationMessage loading>Inline</ValidationMessage>
        <ValidationMessage variant="sectional" state="error" loading>
          Error
        </ValidationMessage>
      </>,
    )
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
  })

  describe("retry", () => {
    it("is a real button named Retry, on an error", async () => {
      const onRetry = vi.fn()
      render(
        <ValidationMessage state="error" onRetry={onRetry}>
          Couldn&apos;t load the policy
        </ValidationMessage>,
      )
      await userEvent.click(screen.getByRole("button", { name: "Retry" }))
      expect(onRetry).toHaveBeenCalledTimes(1)
    })

    it("takes another label", () => {
      render(
        <ValidationMessage state="error" onRetry={() => {}} retryLabel="Reintentar">
          No se pudo cargar
        </ValidationMessage>,
      )
      expect(screen.getByRole("button", { name: "Reintentar" })).toBeInTheDocument()
    })

    it("is only drawn for an error, as in Figma", () => {
      render(
        <ValidationMessage state="caution" onRetry={() => {}}>
          Heads up
        </ValidationMessage>,
      )
      expect(screen.queryByRole("button")).not.toBeInTheDocument()
    })

    it("shows no button without onRetry", () => {
      render(<ValidationMessage state="error">Couldn&apos;t load the policy</ValidationMessage>)
      expect(screen.queryByRole("button")).not.toBeInTheDocument()
    })
  })

  it("passes a className to the message", () => {
    render(<ValidationMessage className="mt-2">Hello</ValidationMessage>)
    expect(document.querySelector("[data-slot=validation-message]")).toHaveClass("mt-2")
  })
})
