import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Checkbox } from "./checkbox"

describe("Checkbox", () => {
  it("is a checkbox named by its visible label", () => {
    render(<Checkbox label="Email me" />)
    expect(screen.getByRole("checkbox", { name: "Email me" })).not.toBeChecked()
    expect(screen.getByText("Email me")).toBeVisible()
  })

  it("toggles when the control or the label is clicked", async () => {
    render(<Checkbox label="Email me" />)
    const checkbox = screen.getByRole("checkbox", { name: "Email me" })
    await userEvent.click(checkbox)
    expect(checkbox).toBeChecked()
    await userEvent.click(screen.getByText("Email me"))
    expect(checkbox).not.toBeChecked()
  })

  it("toggles with the space key", async () => {
    render(<Checkbox label="Email me" />)
    await userEvent.tab()
    await userEvent.keyboard(" ")
    expect(screen.getByRole("checkbox")).toBeChecked()
  })

  it("calls onCheckedChange, and works controlled", async () => {
    const onCheckedChange = vi.fn()
    render(<Checkbox label="Email me" checked={false} onCheckedChange={onCheckedChange} />)
    await userEvent.click(screen.getByRole("checkbox"))
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything())
    expect(screen.getByRole("checkbox")).not.toBeChecked()
  })

  it("exposes the indeterminate state as mixed", () => {
    render(<Checkbox label="Select all" indeterminate />)
    expect(screen.getByRole("checkbox", { name: "Select all" })).toBePartiallyChecked()
  })

  it("draws a check when checked and a dash when indeterminate", () => {
    const { container, rerender } = render(<Checkbox label="Select all" defaultChecked />)
    expect(container.querySelector("[data-slot=checkbox-indicator] svg")).toBeInTheDocument()
    rerender(<Checkbox label="Select all" indeterminate />)
    expect(container.querySelector("[data-slot=checkbox-indicator] svg")).not.toBeInTheDocument()
    expect(container.querySelector("[data-slot=checkbox-indicator]")).toBeInTheDocument()
  })

  it("draws nothing inside while unchecked", () => {
    const { container } = render(<Checkbox label="Email me" />)
    expect(container.querySelector("[data-slot=checkbox-indicator]")).not.toBeInTheDocument()
  })

  it("describes the checkbox with its description", () => {
    render(<Checkbox label="Email me" description="A weekly digest" />)
    expect(screen.getByRole("checkbox", { name: "Email me" })).toHaveAccessibleDescription("A weekly digest")
  })

  it("is not toggled and is marked disabled when disabled", async () => {
    const onCheckedChange = vi.fn()
    render(<Checkbox label="Email me" disabled onCheckedChange={onCheckedChange} />)
    const checkbox = screen.getByRole("checkbox", { name: "Email me" })
    await userEvent.click(checkbox)
    await userEvent.click(screen.getByText("Email me"))
    expect(onCheckedChange).not.toHaveBeenCalled()
    expect(checkbox).toHaveAttribute("aria-disabled", "true")
  })

  it("submits its value with a form", () => {
    const { container } = render(
      <form>
        <Checkbox label="Email me" name="digest" value="weekly" defaultChecked />
      </form>,
    )
    const form = container.querySelector("form")!
    expect(new FormData(form).get("digest")).toBe("weekly")
  })

  it("applies className to the whole field", () => {
    const { container } = render(<Checkbox label="Email me" className="mt-4" />)
    expect(container.querySelector("[data-slot=checkbox]")).toHaveClass("mt-4")
  })
})
