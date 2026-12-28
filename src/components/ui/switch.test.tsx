import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Switch } from "./switch"

describe("Switch", () => {
  it("is a switch named by its visible label", () => {
    render(<Switch label="Wi-Fi" />)
    expect(screen.getByRole("switch", { name: "Wi-Fi" })).not.toBeChecked()
    expect(screen.getByText("Wi-Fi")).toBeVisible()
  })

  it("toggles when the control or the label is clicked", async () => {
    render(<Switch label="Wi-Fi" />)
    const control = screen.getByRole("switch", { name: "Wi-Fi" })
    await userEvent.click(control)
    expect(control).toBeChecked()
    await userEvent.click(screen.getByText("Wi-Fi"))
    expect(control).not.toBeChecked()
  })

  it("toggles with the space key", async () => {
    render(<Switch label="Wi-Fi" />)
    await userEvent.tab()
    await userEvent.keyboard(" ")
    expect(screen.getByRole("switch")).toBeChecked()
  })

  it("starts on with defaultChecked", () => {
    render(<Switch label="Wi-Fi" defaultChecked />)
    expect(screen.getByRole("switch")).toBeChecked()
  })

  it("calls onCheckedChange, and works controlled", async () => {
    const onCheckedChange = vi.fn()
    render(<Switch label="Wi-Fi" checked={false} onCheckedChange={onCheckedChange} />)
    await userEvent.click(screen.getByRole("switch"))
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything())
    expect(screen.getByRole("switch")).not.toBeChecked()
  })

  it("describes the switch with its description", () => {
    render(<Switch label="Wi-Fi" description="Join known networks automatically" />)
    expect(screen.getByRole("switch", { name: "Wi-Fi" })).toHaveAccessibleDescription(
      "Join known networks automatically",
    )
  })

  it("is not toggled and is marked disabled when disabled", async () => {
    const onCheckedChange = vi.fn()
    render(<Switch label="Wi-Fi" disabled onCheckedChange={onCheckedChange} />)
    const control = screen.getByRole("switch", { name: "Wi-Fi" })
    await userEvent.click(control)
    await userEvent.click(screen.getByText("Wi-Fi"))
    expect(onCheckedChange).not.toHaveBeenCalled()
    expect(control).toHaveAttribute("aria-disabled", "true")
  })

  it("submits its value with a form only while on", () => {
    const { container } = render(
      <form>
        <Switch label="On" name="a" defaultChecked />
        <Switch label="Off" name="b" />
      </form>,
    )
    const data = new FormData(container.querySelector("form")!)
    expect(data.get("a")).toBe("on")
    expect(data.get("b")).toBeNull()
  })

  it("applies className to the whole field", () => {
    const { container } = render(<Switch label="Wi-Fi" className="mt-4" />)
    expect(container.querySelector("[data-slot=switch]")).toHaveClass("mt-4")
  })
})
