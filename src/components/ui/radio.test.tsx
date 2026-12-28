import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Radio, RadioGroup } from "./radio"

function Plans(props: React.ComponentProps<typeof RadioGroup>) {
  return (
    <RadioGroup aria-label="Plan" {...props}>
      <Radio value="free" label="Free" description="For trying things out" />
      <Radio value="pro" label="Pro" />
      <Radio value="team" label="Team" />
    </RadioGroup>
  )
}

describe("Radio", () => {
  it("is a radio group of radios named by their visible labels", () => {
    render(<Plans />)
    expect(screen.getByRole("radiogroup", { name: "Plan" })).toBeInTheDocument()
    expect(screen.getAllByRole("radio")).toHaveLength(3)
    expect(screen.getByRole("radio", { name: "Free" })).not.toBeChecked()
  })

  it("selects one at a time, by clicking the radio or its label", async () => {
    render(<Plans />)
    await userEvent.click(screen.getByRole("radio", { name: "Free" }))
    expect(screen.getByRole("radio", { name: "Free" })).toBeChecked()
    await userEvent.click(screen.getByText("Pro"))
    expect(screen.getByRole("radio", { name: "Pro" })).toBeChecked()
    expect(screen.getByRole("radio", { name: "Free" })).not.toBeChecked()
  })

  it("starts with defaultValue selected", () => {
    render(<Plans defaultValue="pro" />)
    expect(screen.getByRole("radio", { name: "Pro" })).toBeChecked()
  })

  it("calls onValueChange, and works controlled", async () => {
    const onValueChange = vi.fn()
    render(<Plans value="free" onValueChange={onValueChange} />)
    await userEvent.click(screen.getByRole("radio", { name: "Pro" }))
    expect(onValueChange).toHaveBeenCalledWith("pro", expect.anything())
    expect(screen.getByRole("radio", { name: "Free" })).toBeChecked()
  })

  it("moves the selection with the arrow keys", async () => {
    render(<Plans defaultValue="free" />)
    await userEvent.tab()
    await userEvent.keyboard("{ArrowDown}")
    expect(screen.getByRole("radio", { name: "Pro" })).toBeChecked()
  })

  it("describes a radio with its description", () => {
    render(<Plans />)
    expect(screen.getByRole("radio", { name: "Free" })).toHaveAccessibleDescription("For trying things out")
  })

  it("draws a dot only in the selected radio", () => {
    const { container } = render(<Plans defaultValue="pro" />)
    expect(container.querySelectorAll("[data-slot=radio-indicator]")).toHaveLength(1)
  })

  it("cannot select a disabled radio", async () => {
    render(
      <RadioGroup aria-label="Plan">
        <Radio value="free" label="Free" />
        <Radio value="pro" label="Pro" disabled />
      </RadioGroup>,
    )
    await userEvent.click(screen.getByRole("radio", { name: "Pro" }))
    await userEvent.click(screen.getByText("Pro"))
    expect(screen.getByRole("radio", { name: "Pro" })).not.toBeChecked()
    expect(screen.getByRole("radio", { name: "Pro" })).toHaveAttribute("aria-disabled", "true")
  })

  it("disables every radio when the group is disabled", async () => {
    render(<Plans disabled />)
    await userEvent.click(screen.getByRole("radio", { name: "Free" }))
    for (const radio of screen.getAllByRole("radio")) {
      expect(radio).not.toBeChecked()
      expect(radio).toHaveAttribute("aria-disabled", "true")
    }
  })

  it("submits the selected value with a form", () => {
    const { container } = render(
      <form>
        <Plans name="plan" defaultValue="pro" />
      </form>,
    )
    expect(new FormData(container.querySelector("form")!).get("plan")).toBe("pro")
  })

  it("applies className to the item and to the group", () => {
    const { container } = render(
      <RadioGroup aria-label="Plan" className="gap-4">
        <Radio value="free" label="Free" className="mt-4" />
      </RadioGroup>,
    )
    expect(container.querySelector("[data-slot=radio-group]")).toHaveClass("gap-4")
    expect(container.querySelector("[data-slot=radio]")).toHaveClass("mt-4")
  })
})
