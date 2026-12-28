import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { Input } from "./input"

describe("Input", () => {
  it("is a textbox named by its visible label", () => {
    render(<Input label="Email" />)
    expect(screen.getByRole("textbox", { name: "Email" })).toBeInTheDocument()
    expect(screen.getByText("Email")).toBeVisible()
  })

  it("accepts typing, controlled or not", async () => {
    render(<Input label="Email" />)
    const input = screen.getByRole("textbox", { name: "Email" })
    await userEvent.type(input, "ada@example.com")
    expect(input).toHaveValue("ada@example.com")
  })

  it("marks itself filled once it has a value, so the label floats", async () => {
    const { container } = render(<Input label="Email" />)
    const root = container.querySelector("[data-slot=input]")
    expect(root).not.toHaveAttribute("data-filled")
    await userEvent.type(screen.getByRole("textbox"), "a")
    expect(root).toHaveAttribute("data-filled")
  })

  it("marks itself focused while the field has focus", async () => {
    const { container } = render(<Input label="Email" />)
    const root = container.querySelector("[data-slot=input]")
    await userEvent.tab()
    expect(root).toHaveAttribute("data-focused")
    await userEvent.tab()
    expect(root).not.toHaveAttribute("data-focused")
  })

  it("marks required fields and shows the asterisk without changing the name", () => {
    render(<Input label="Email" required />)
    const input = screen.getByRole("textbox", { name: "Email" })
    expect(input).toBeRequired()
    expect(screen.getByText("*")).toHaveAttribute("aria-hidden", "true")
  })

  it("describes the field with its helper text", () => {
    render(<Input label="Email" helperText="We never share it" />)
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveAccessibleDescription("We never share it")
  })

  it("is invalid and describes itself with the error message", () => {
    render(<Input label="Email" error="Enter a valid email" />)
    const input = screen.getByRole("textbox", { name: "Email" })
    expect(input).toBeInvalid()
    expect(input).toHaveAccessibleDescription("Enter a valid email")
  })

  it("describes itself with both helper text and error", () => {
    render(<Input label="Email" helperText="We never share it" error="Enter a valid email" />)
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveAccessibleDescription(
      "We never share it Enter a valid email",
    )
  })

  it("can be invalid without a message", () => {
    render(<Input label="Email" invalid />)
    expect(screen.getByRole("textbox", { name: "Email" })).toBeInvalid()
  })

  it("shows a success message, unless there is an error", () => {
    const { rerender } = render(<Input label="Username" success="Username is available" />)
    expect(screen.getByRole("textbox", { name: "Username" })).toHaveAccessibleDescription("Username is available")
    rerender(<Input label="Username" success="Username is available" error="Taken" />)
    expect(screen.queryByText("Username is available")).not.toBeInTheDocument()
  })

  it("is disabled and ignores typing", async () => {
    render(<Input label="Email" disabled />)
    const input = screen.getByRole("textbox", { name: "Email" })
    expect(input).toBeDisabled()
    await userEvent.type(input, "x")
    expect(input).toHaveValue("")
  })

  it("is read-only but still focusable", async () => {
    render(<Input label="Email" readOnly defaultValue="ada@example.com" />)
    const input = screen.getByRole("textbox", { name: "Email" })
    await userEvent.tab()
    expect(input).toHaveFocus()
    await userEvent.type(input, "x")
    expect(input).toHaveValue("ada@example.com")
  })

  it("renders a trailing slot", () => {
    render(<Input label="Weight" trailing={<span>kg</span>} />)
    expect(screen.getByText("kg")).toBeInTheDocument()
  })

  it("passes native input props through and merges className on the field", () => {
    const { container } = render(<Input label="Email" type="email" name="email" className="w-72" />)
    const input = screen.getByRole("textbox", { name: "Email" })
    expect(input).toHaveAttribute("type", "email")
    expect(input).toHaveAttribute("name", "email")
    expect(container.querySelector("[data-slot=input]")).toHaveClass("w-72")
  })
})
