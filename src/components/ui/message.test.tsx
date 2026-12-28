import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Message } from "./message"

describe("Message", () => {
  it("shows the title and the supporting text, and is an info banner by default", () => {
    render(<Message title="Your trial expires in 18 days">Upgrade to keep your policies.</Message>)
    expect(screen.getByText("Your trial expires in 18 days")).toBeInTheDocument()
    expect(screen.getByText("Upgrade to keep your policies.")).toBeInTheDocument()
    expect(document.querySelector("[data-slot=message]")).toHaveAttribute("data-state", "info")
  })

  it("takes each of the four states, with an icon hidden from assistive technology", () => {
    render(
      <>
        <Message state="info" title="Info" />
        <Message state="caution" title="Caution" />
        <Message state="error" title="Error" />
        <Message state="success" title="Success" />
      </>,
    )
    const banners = [...document.querySelectorAll("[data-slot=message]")]
    expect(banners.map((el) => el.getAttribute("data-state"))).toEqual(["info", "caution", "error", "success"])
    for (const banner of banners) {
      expect(banner.querySelector("svg")?.closest("[aria-hidden]")).not.toBeNull()
    }
  })

  it("has no dismiss button unless it is given onDismiss", () => {
    render(<Message title="Hello" />)
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })

  it("dismisses through a button named for what it does", async () => {
    const onDismiss = vi.fn()
    const { rerender } = render(<Message title="Hello" onDismiss={onDismiss} />)
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
    rerender(<Message title="Hola" onDismiss={onDismiss} dismissLabel="Descartar" />)
    expect(screen.getByRole("button", { name: "Descartar" })).toBeInTheDocument()
  })

  it("shows up to two action buttons and runs the one that was chosen", async () => {
    const onView = vi.fn()
    const onSnooze = vi.fn()
    render(
      <Message
        state="caution"
        title="A new version is available"
        actions={[
          { label: "Update now", onClick: onView },
          { label: "Remind me later", onClick: onSnooze },
        ]}
      />,
    )
    expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual(["Update now", "Remind me later"])
    await userEvent.click(screen.getByRole("button", { name: "Remind me later" }))
    expect(onSnooze).toHaveBeenCalledTimes(1)
    expect(onView).not.toHaveBeenCalled()
  })

  it("tabs through the actions, then the dismiss button", async () => {
    render(<Message title="Hello" actions={[{ label: "View details" }]} onDismiss={() => {}} />)
    await userEvent.tab()
    expect(screen.getByRole("button", { name: "View details" })).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole("button", { name: "Dismiss" })).toHaveFocus()
  })

  it("passes a role through, so an error that appears after an action can be an alert", () => {
    render(<Message state="error" title="Scan engine failed to start" role="alert" />)
    expect(screen.getByRole("alert")).toHaveTextContent("Scan engine failed to start")
  })

  it("passes a className to the banner", () => {
    render(<Message title="Hello" className="mb-2" />)
    expect(document.querySelector("[data-slot=message]")).toHaveClass("mb-2")
  })
})
