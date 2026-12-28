import { act, fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Search, type SearchResult } from "./search"

afterEach(() => vi.useRealTimers())

function setup(props: Partial<React.ComponentProps<typeof Search>> = {}) {
  const onSearch = vi.fn()
  render(<Search aria-label="Search incidents" onSearch={onSearch} {...props} />)
  return { user: userEvent.setup(), onSearch, input: screen.getByRole("searchbox", { name: "Search incidents" }) }
}

/** Sets the whole text at once and lets a fake clock be stepped, which userEvent cannot do. */
const enter = (input: HTMLElement, text: string) => act(() => void fireEvent.change(input, { target: { value: text } }))
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms))

describe("Search", () => {
  it("is a search box named by aria-label, with a placeholder", () => {
    render(<Search aria-label="Search incidents" />)
    const input = screen.getByRole("searchbox", { name: "Search incidents" })
    expect(input).toHaveAttribute("placeholder", "Search")
  })

  it("reports every change through onValueChange", async () => {
    const onValueChange = vi.fn()
    render(<Search aria-label="Search" onValueChange={onValueChange} />)
    await userEvent.type(screen.getByRole("searchbox"), "ab")
    expect(onValueChange).toHaveBeenNthCalledWith(1, "a")
    expect(onValueChange).toHaveBeenNthCalledWith(2, "ab")
  })

  it("works controlled", () => {
    const { rerender } = render(<Search aria-label="Search" value="alpha" />)
    expect(screen.getByRole("searchbox")).toHaveValue("alpha")
    rerender(<Search aria-label="Search" value="beta" />)
    expect(screen.getByRole("searchbox")).toHaveValue("beta")
  })

  describe("onSearch", () => {
    it("waits 500 ms after the last keystroke, and only searches the latest text", () => {
      vi.useFakeTimers()
      const { onSearch, input } = setup()
      enter(input, "alp")
      wait(499)
      expect(onSearch).not.toHaveBeenCalled()
      enter(input, "alph")
      wait(499)
      expect(onSearch).not.toHaveBeenCalled()
      wait(1)
      expect(onSearch).toHaveBeenCalledTimes(1)
      expect(onSearch).toHaveBeenCalledWith("alph")
    })

    it("does not search below the minimum number of characters", () => {
      vi.useFakeTimers()
      const { onSearch, input } = setup()
      enter(input, "ab")
      wait(2000)
      expect(onSearch).not.toHaveBeenCalled()
    })

    it("can be lowered to 1 character, and searches at once with debounce 0", async () => {
      const { user, onSearch, input } = setup({ minLength: 1, debounce: 0 })
      await user.type(input, "a")
      expect(onSearch).toHaveBeenCalledWith("a")
    })

    it("restores the results when the text drops below the minimum", async () => {
      const { user, onSearch, input } = setup({ debounce: 0 })
      await user.type(input, "abc")
      expect(onSearch).toHaveBeenLastCalledWith("abc")
      await user.type(input, "{Backspace}")
      expect(onSearch).toHaveBeenLastCalledWith("")
      expect(onSearch).toHaveBeenCalledTimes(2)
    })

    it("cancels a pending search when the text drops below the minimum", () => {
      vi.useFakeTimers()
      const { onSearch, input } = setup()
      enter(input, "abc")
      enter(input, "ab")
      wait(2000)
      expect(onSearch).not.toHaveBeenCalled()
    })

    it("restores the results when the text is deleted", async () => {
      const { user, onSearch, input } = setup({ debounce: 0 })
      await user.type(input, "abc")
      await user.clear(input)
      expect(onSearch).toHaveBeenLastCalledWith("")
    })

    it("does not report the same value twice", async () => {
      const { user, onSearch, input } = setup({ debounce: 0, minLength: 1 })
      await user.type(input, "a")
      await user.type(input, "{Backspace}")
      await user.type(input, "{Backspace}")
      expect(onSearch.mock.calls).toEqual([["a"], [""]])
    })
  })

  describe("clear button", () => {
    it("appears only when there is a value", async () => {
      render(<Search aria-label="Search" />)
      expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument()
      await userEvent.type(screen.getByRole("searchbox"), "a")
      expect(screen.getByRole("button", { name: "Clear search" })).toBeInTheDocument()
    })

    it("empties the field, restores the results and keeps focus in the field", async () => {
      const { user, onSearch, input } = setup({ debounce: 0, defaultValue: "alpha" })
      await user.type(input, "!")
      expect(onSearch).toHaveBeenLastCalledWith("alpha!")
      await user.click(screen.getByRole("button", { name: "Clear search" }))
      expect(input).toHaveValue("")
      expect(onSearch).toHaveBeenLastCalledWith("")
      expect(input).toHaveFocus()
    })

    it("has a translatable name", () => {
      render(<Search aria-label="Search" defaultValue="a" clearLabel="Borrar búsqueda" />)
      expect(screen.getByRole("button", { name: "Borrar búsqueda" })).toBeInTheDocument()
    })

    it("is hidden while loading, disabled or read-only", () => {
      const { rerender } = render(<Search aria-label="Search" defaultValue="a" loading />)
      expect(screen.queryByRole("button")).not.toBeInTheDocument()
      rerender(<Search aria-label="Search" defaultValue="a" disabled />)
      expect(screen.queryByRole("button")).not.toBeInTheDocument()
      rerender(<Search aria-label="Search" defaultValue="a" readOnly />)
      expect(screen.queryByRole("button")).not.toBeInTheDocument()
    })
  })

  it("marks the field busy while loading", () => {
    render(<Search aria-label="Search" loading />)
    expect(screen.getByRole("searchbox")).toHaveAttribute("aria-busy", "true")
  })

  it("shows the match count after the clear button, in a polite live region", () => {
    render(<Search aria-label="Search" defaultValue="abc" matchCount="12 results" />)
    const count = screen.getByText("12 results")
    expect(count).toHaveAttribute("aria-live", "polite")
    const clear = screen.getByRole("button", { name: "Clear search" })
    expect(clear.compareDocumentPosition(count) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it("is disabled", () => {
    render(<Search aria-label="Search" disabled />)
    expect(screen.getByRole("searchbox")).toBeDisabled()
  })

  describe("results menu", () => {
    const results: SearchResult[] = [
      { value: "endpoint", label: "Endpoint", subtitle: "Device", count: 4 },
      { value: "end-user", label: "End User" },
      { value: "other", label: "Other", disabled: true },
    ]

    it("is a combobox, and stays closed until there is enough text", async () => {
      render(<Search aria-label="Search" results={results} />)
      const input = screen.getByRole("combobox", { name: "Search" })
      await userEvent.type(input, "En")
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
      await userEvent.type(input, "d")
      expect(await screen.findByRole("listbox")).toBeInTheDocument()
      expect(screen.getAllByRole("option")).toHaveLength(3)
    })

    it("opens with a lower minimum", async () => {
      render(<Search aria-label="Search" results={results} minLength={1} />)
      await userEvent.type(screen.getByRole("combobox"), "e")
      expect(await screen.findByRole("listbox")).toBeInTheDocument()
    })

    it("shows the part of each label that matches in semi bold", async () => {
      render(<Search aria-label="Search" results={results} />)
      await userEvent.type(screen.getByRole("combobox"), "end")
      const option = await screen.findByRole("option", { name: /Endpoint/ })
      expect(within(option).getByText("End", { selector: "strong" })).toBeInTheDocument()
      expect(option).toHaveTextContent("Endpoint")
    })

    it("shows the subtitle and count of a result", async () => {
      render(<Search aria-label="Search" results={results} />)
      await userEvent.type(screen.getByRole("combobox"), "end")
      const option = await screen.findByRole("option", { name: /Endpoint/ })
      expect(within(option).getByText("Device")).toBeInTheDocument()
      expect(within(option).getByText("4")).toBeInTheDocument()
    })

    it("shows an empty row when there are no results", async () => {
      render(<Search aria-label="Search" results={[]} />)
      await userEvent.type(screen.getByRole("combobox"), "zzz")
      expect(await screen.findByText("No results found")).toBeInTheDocument()
    })

    it("fills the field with a chosen result, reports it, and closes without searching for it", async () => {
      const onResultSelect = vi.fn()
      const onSearch = vi.fn()
      render(
        <Search
          aria-label="Search"
          results={results}
          onResultSelect={onResultSelect}
          onSearch={onSearch}
          debounce={0}
          minLength={1}
        />,
      )
      await userEvent.type(screen.getByRole("combobox"), "e")
      expect(onSearch).toHaveBeenCalledTimes(1)
      await userEvent.click(await screen.findByRole("option", { name: /End User/ }))
      expect(screen.getByRole("combobox")).toHaveValue("End User")
      expect(onResultSelect).toHaveBeenCalledWith(results[1])
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
      expect(onSearch).toHaveBeenCalledTimes(1)
    })

    it("chooses with the keyboard while focus stays in the field", async () => {
      const onResultSelect = vi.fn()
      render(<Search aria-label="Search" results={results} onResultSelect={onResultSelect} />)
      const input = screen.getByRole("combobox")
      await userEvent.type(input, "end")
      await screen.findByRole("listbox")
      await userEvent.keyboard("{ArrowDown}{Enter}")
      expect(onResultSelect).toHaveBeenCalledWith(results[0])
      expect(input).toHaveFocus()
    })

    it("opens again when a field that already has text is clicked", async () => {
      render(<Search aria-label="Search" results={results} defaultValue="end" />)
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
      await userEvent.click(screen.getByRole("combobox"))
      expect(await screen.findByRole("listbox")).toBeInTheDocument()
    })

    it("closes with Escape", async () => {
      render(<Search aria-label="Search" results={results} />)
      const input = screen.getByRole("combobox")
      await userEvent.type(input, "end")
      await screen.findByRole("listbox")
      await userEvent.keyboard("{Escape}")
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
    })

    it("closes when the field is cleared", async () => {
      render(<Search aria-label="Search" results={results} />)
      const input = screen.getByRole("combobox")
      await userEvent.type(input, "end")
      await screen.findByRole("listbox")
      // Base UI hides everything but the combobox from assistive technology while the menu is open.
      await userEvent.click(screen.getByLabelText("Clear search"))
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
      expect(input).toHaveValue("")
    })
  })

  it("has a compact variant and a small size", () => {
    const { rerender, container } = render(<Search aria-label="Search" variant="compact" />)
    expect(container.querySelector("[data-slot=search]")).toHaveAttribute("data-variant", "compact")
    expect(container.querySelector("[data-slot=search]")).toHaveAttribute("data-size", "small")
    rerender(<Search aria-label="Search" size="small" />)
    expect(container.querySelector("[data-slot=search]")).toHaveAttribute("data-size", "small")
    rerender(<Search aria-label="Search" />)
    expect(container.querySelector("[data-slot=search]")).toHaveAttribute("data-size", "default")
  })
})
