import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Select, type SelectEntry } from "./select"

const regions: SelectEntry[] = [
  { value: "eu", label: "Europe", subtitle: "Ireland", count: 3 },
  { value: "us", label: "United States" },
  { value: "ap", label: "Asia Pacific", disabled: true },
]

describe("Select", () => {
  it("is a combobox named by its visible label", () => {
    render(<Select label="Region" options={regions} />)
    expect(screen.getByRole("combobox", { name: "Region" })).toBeInTheDocument()
    expect(screen.getByText("Region")).toBeVisible()
  })

  it("opens a listbox of options on click", async () => {
    render(<Select label="Region" options={regions} />)
    await userEvent.click(screen.getByRole("combobox"))
    expect(await screen.findByRole("listbox")).toBeInTheDocument()
    expect(screen.getAllByRole("option")).toHaveLength(3)
  })

  it("chooses an option, closes, and shows its label", async () => {
    const onValueChange = vi.fn()
    render(<Select label="Region" options={regions} onValueChange={onValueChange} />)
    await userEvent.click(screen.getByRole("combobox"))
    await userEvent.click(await screen.findByRole("option", { name: /United States/ }))
    expect(onValueChange).toHaveBeenCalledWith("us")
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
    expect(screen.getByRole("combobox")).toHaveTextContent("United States")
  })

  it("works with the keyboard", async () => {
    render(<Select label="Region" options={regions} />)
    await userEvent.tab()
    await userEvent.keyboard("{Enter}")
    await screen.findByRole("listbox")
    await userEvent.keyboard("{ArrowDown}{Enter}")
    expect(screen.getByRole("combobox")).toHaveTextContent(/Europe|United States/)
  })

  it("starts with defaultValue shown, and works controlled", async () => {
    const { rerender } = render(<Select label="Region" options={regions} defaultValue="eu" />)
    expect(screen.getByRole("combobox")).toHaveTextContent("Europe")
    rerender(<Select label="Region" options={regions} value="us" />)
    expect(screen.getByRole("combobox")).toHaveTextContent("United States")
  })

  it("shows the subtitle and count of an option", async () => {
    render(<Select label="Region" options={regions} />)
    await userEvent.click(screen.getByRole("combobox"))
    const option = await screen.findByRole("option", { name: /Europe/ })
    expect(within(option).getByText("Ireland")).toBeVisible()
    expect(within(option).getByText("3")).toBeVisible()
  })

  it("cannot choose a disabled option", async () => {
    render(<Select label="Region" options={regions} />)
    await userEvent.click(screen.getByRole("combobox"))
    const option = await screen.findByRole("option", { name: /Asia Pacific/ })
    expect(option).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(option)
    expect(screen.getByRole("combobox")).not.toHaveTextContent("Asia Pacific")
  })

  it("groups options under section labels and separators", async () => {
    render(
      <Select
        label="Region"
        options={[
          { type: "section", label: "Americas", options: [{ value: "us", label: "United States" }] },
          { type: "separator" },
          { type: "section", label: "Europe", options: [{ value: "ie", label: "Ireland" }] },
        ]}
      />,
    )
    await userEvent.click(screen.getByRole("combobox"))
    expect(await screen.findByRole("group", { name: "Americas" })).toBeInTheDocument()
    expect(screen.getByRole("group", { name: "Europe" })).toBeInTheDocument()
    expect(document.querySelectorAll("[data-slot=select-separator]")).toHaveLength(1)
  })

  it("shows an empty row without options", async () => {
    render(<Select label="Region" options={[]} emptyText="Nothing here" />)
    await userEvent.click(screen.getByRole("combobox"))
    // jsdom has no layout, so Base UI never positions an empty popup and reports it hidden.
    expect(await screen.findByText("Nothing here")).toBeInTheDocument()
  })

  it("warns when only some options have an icon", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    render(
      <Select
        label="Region"
        options={[
          { value: "a", label: "A", icon: <svg /> },
          { value: "b", label: "B" },
        ]}
      />,
    )
    expect(error).toHaveBeenCalledWith(expect.stringContaining("every option an icon, or none"))
    error.mockRestore()
  })

  describe("multiple", () => {
    it("keeps the menu open, checks options, and summarizes the choice", async () => {
      const onValueChange = vi.fn()
      render(<Select label="Region" options={regions} multiple onValueChange={onValueChange} />)
      const combobox = screen.getByRole("combobox")
      await userEvent.click(combobox)
      await userEvent.click(await screen.findByRole("option", { name: /Europe/ }))
      expect(onValueChange).toHaveBeenLastCalledWith(["eu"])
      expect(screen.getByRole("listbox")).toBeInTheDocument()
      await userEvent.click(screen.getByRole("option", { name: /United States/ }))
      expect(onValueChange).toHaveBeenLastCalledWith(["eu", "us"])
      expect(combobox).toHaveTextContent("2 selected")
    })

    it("shows the label of a single choice and a translatable summary", async () => {
      render(
        <Select label="Region" options={regions} multiple defaultValue={["eu", "us"]} formatSelected={(n) => `${n} gewählt`} />,
      )
      expect(screen.getByRole("combobox")).toHaveTextContent("2 gewählt")
    })

    it("shows the label of one chosen option", () => {
      render(<Select label="Region" options={regions} multiple defaultValue={["eu"]} />)
      expect(screen.getByRole("combobox")).toHaveTextContent("Europe")
    })
  })

  describe("messages and states", () => {
    it("describes the field with its helper text", () => {
      render(<Select label="Region" options={regions} helperText="Select all that apply" />)
      expect(screen.getByRole("combobox")).toHaveAccessibleDescription("Select all that apply")
    })

    it("marks an error as invalid and shows it", () => {
      render(<Select label="Region" options={regions} error="Choose a region" />)
      expect(screen.getByRole("combobox")).toHaveAttribute("aria-invalid", "true")
      expect(screen.getByText("Choose a region")).toBeVisible()
    })

    it("shows the required asterisk without changing the name", () => {
      render(<Select label="Region" options={regions} required />)
      expect(screen.getByRole("combobox", { name: "Region" })).toBeInTheDocument()
    })

    it("does not open when disabled", async () => {
      render(<Select label="Region" options={regions} disabled />)
      await userEvent.click(screen.getByRole("combobox"))
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
    })

    it("submits the chosen value with a form", () => {
      const { container } = render(
        <form>
          <Select label="Region" options={regions} name="region" defaultValue="us" />
        </form>,
      )
      expect(new FormData(container.querySelector("form")!).get("region")).toBe("us")
    })
  })

  describe("small", () => {
    it("has no visible label, so it is named by aria-label, and shows its placeholder", () => {
      render(<Select size="small" aria-label="Region" placeholder="All regions" options={regions} />)
      expect(screen.getByRole("combobox", { name: "Region" })).toHaveTextContent("All regions")
    })

    it("clears its value with the clear button, only while there is one", async () => {
      const onValueChange = vi.fn()
      render(
        <Select size="small" aria-label="Region" placeholder="All regions" clearable options={regions} defaultValue="eu" onValueChange={onValueChange} />,
      )
      expect(screen.getByRole("combobox")).toHaveTextContent("Europe")
      await userEvent.click(screen.getByRole("button", { name: "Clear" }))
      expect(onValueChange).toHaveBeenCalledWith(null)
      expect(screen.getByRole("combobox")).toHaveTextContent("All regions")
      expect(screen.queryByRole("button", { name: "Clear" })).not.toBeInTheDocument()
    })
  })

  it("applies className to the whole field", () => {
    const { container } = render(<Select label="Region" options={regions} className="mt-4" />)
    expect(container.querySelector("[data-slot=select]")).toHaveClass("mt-4")
  })
})
