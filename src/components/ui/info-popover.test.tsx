import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { Checkbox } from "./checkbox"
import { Input } from "./input"
import { Radio, RadioGroup } from "./radio"
import { Switch } from "./switch"

const info = { label: "About this setting", title: "Why we ask", children: "It helps us tune alerts." }

// The info icon is the same in every control: a button after the label that opens a Popover.
const controls: [string, () => React.ReactElement, string][] = [
  ["Checkbox", () => <Checkbox label="Share usage data" info={info} />, "checkbox"],
  [
    "Radio",
    () => (
      <RadioGroup aria-label="Plan">
        <Radio value="a" label="Share usage data" info={info} />
      </RadioGroup>
    ),
    "radio",
  ],
  ["Switch", () => <Switch label="Share usage data" info={info} />, "switch"],
  ["Input", () => <Input label="Share usage data" info={info} />, "textbox"],
]

describe.each(controls)("%s with an info icon", (_name, ui, role) => {
  it("shows a button named by `label` that opens the panel", async () => {
    const user = userEvent.setup({ delay: null })
    render(ui())
    const button = screen.getByRole("button", { name: "About this setting" })
    expect(button).toHaveAttribute("aria-haspopup", "dialog")
    await user.click(button)
    const dialog = await screen.findByRole("dialog", { name: "Why we ask" })
    expect(dialog).toHaveAccessibleDescription("It helps us tune alerts.")
  })

  it("keeps the control's own name", () => {
    render(ui())
    expect(screen.getByRole(role, { name: /Share usage data/ })).toBeInTheDocument()
  })

  it("can be reached by Tab", async () => {
    const user = userEvent.setup({ delay: null })
    render(ui())
    await user.tab()
    await user.tab()
    expect(screen.getByRole("button", { name: "About this setting" })).toHaveFocus()
  })
})

describe("the info icon does not act on the control", () => {
  it("has no info button without `info`", () => {
    render(<Checkbox label="Plain" />)
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })

  it("opening it does not toggle a checkbox", async () => {
    const user = userEvent.setup({ delay: null })
    render(<Checkbox label="Share usage data" info={info} />)
    await user.click(screen.getByRole("button", { name: "About this setting" }))
    expect(screen.getByRole("checkbox")).not.toBeChecked()
  })

  it("opening it does not toggle a switch", async () => {
    const user = userEvent.setup({ delay: null })
    render(<Switch label="Share usage data" info={info} />)
    await user.click(screen.getByRole("button", { name: "About this setting" }))
    expect(screen.getByRole("switch")).not.toBeChecked()
  })

  it("opening it does not select a radio", async () => {
    const user = userEvent.setup({ delay: null })
    render(
      <RadioGroup aria-label="Plan">
        <Radio value="a" label="Share usage data" info={info} />
      </RadioGroup>,
    )
    await user.click(screen.getByRole("button", { name: "About this setting" }))
    expect(screen.getByRole("radio")).not.toBeChecked()
  })

  it("is still available on a disabled control, where it can say why", async () => {
    const user = userEvent.setup({ delay: null })
    render(<Switch label="Share usage data" info={info} disabled />)
    await user.click(screen.getByRole("button", { name: "About this setting" }))
    expect(await screen.findByRole("dialog")).toBeInTheDocument()
  })

  it("clicking the label still toggles the control", async () => {
    const user = userEvent.setup({ delay: null })
    render(<Checkbox label="Share usage data" info={info} />)
    await user.click(screen.getByText("Share usage data"))
    expect(screen.getByRole("checkbox")).toBeChecked()
  })
})

describe("Input's info icon", () => {
  it("lets a click on the field itself focus the input", async () => {
    const user = userEvent.setup({ delay: null })
    render(<Input label="Name" info={info} />)
    await user.click(screen.getByRole("textbox"))
    expect(screen.getByRole("textbox")).toHaveFocus()
  })

  it("opening it does not move focus into the input", async () => {
    const user = userEvent.setup({ delay: null })
    render(<Input label="Name" info={info} />)
    await user.click(screen.getByRole("button", { name: "About this setting" }))
    expect(screen.getByRole("textbox")).not.toHaveFocus()
  })
})
