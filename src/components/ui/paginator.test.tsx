import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, it, vi } from "vitest"

import { Paginator } from "./paginator"

const nav = (name: string) => screen.getByRole("button", { name })

describe("Paginator", () => {
  it("is a navigation landmark with the range, 1 to 250 of 630 by default", () => {
    render(<Paginator total={630} />)
    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument()
    expect(screen.getByText("1–250 of 630")).toBeInTheDocument()
  })

  it("announces the range politely", () => {
    render(<Paginator total={630} />)
    expect(screen.getByText("1–250 of 630")).toHaveAttribute("aria-live", "polite")
  })

  describe("which buttons are off (Figma's First, Mid, Last and Single)", () => {
    const enabled = (page: number, total: number) => {
      render(<Paginator total={total} page={page} pageSize={250} />)
      return ["First page", "Previous page", "Next page", "Last page"].map(
        (name) => !nav(name).hasAttribute("disabled"),
      )
    }

    it("First: first and previous are off", () => expect(enabled(1, 630)).toEqual([false, false, true, true]))
    it("Mid: all four are on", () => expect(enabled(2, 630)).toEqual([true, true, true, true]))
    it("Last: next and last are off, and the range is short", () => {
      expect(enabled(3, 630)).toEqual([true, true, false, false])
      expect(screen.getByText("501–630 of 630")).toBeInTheDocument()
    })
    it("Single: all four are off and the range is still shown", () => {
      expect(enabled(1, 8)).toEqual([false, false, false, false])
      expect(screen.getByText("1–8 of 8")).toBeInTheDocument()
    })
  })

  it("shows 0 of 0 when there is nothing", () => {
    render(<Paginator total={0} />)
    expect(screen.getByText("0–0 of 0")).toBeInTheDocument()
    expect(nav("Next page")).toBeDisabled()
  })

  it("moves through the pages and reports each one", async () => {
    const onPageChange = vi.fn()
    render(<Paginator total={630} pageSize={100} onPageChange={onPageChange} />)
    await userEvent.click(nav("Next page"))
    expect(onPageChange).toHaveBeenLastCalledWith(2)
    expect(screen.getByText("101–200 of 630")).toBeInTheDocument()
    await userEvent.click(nav("Last page"))
    expect(onPageChange).toHaveBeenLastCalledWith(7)
    expect(screen.getByText("601–630 of 630")).toBeInTheDocument()
    await userEvent.click(nav("First page"))
    expect(onPageChange).toHaveBeenLastCalledWith(1)
    await userEvent.click(nav("Next page"))
    await userEvent.click(nav("Previous page"))
    expect(onPageChange).toHaveBeenLastCalledWith(1)
  })

  it("follows the page it is given, and does not move by itself", async () => {
    const onPageChange = vi.fn()
    render(<Paginator total={630} page={2} pageSize={100} onPageChange={onPageChange} />)
    await userEvent.click(nav("Next page"))
    expect(onPageChange).toHaveBeenCalledWith(3)
    expect(screen.getByText("101–200 of 630")).toBeInTheDocument()
  })

  it("shows the last page when the total shrinks below the current one", () => {
    const { rerender } = render(<Paginator total={630} page={3} pageSize={250} />)
    rerender(<Paginator total={300} page={3} pageSize={250} />)
    expect(screen.getByText("251–300 of 300")).toBeInTheDocument()
  })

  describe("page size", () => {
    it("is a select named by its label, showing the size", () => {
      render(<Paginator total={630} />)
      const chip = screen.getByRole("combobox", { name: "Items per page:" })
      expect(chip).toHaveTextContent("250")
    })

    it("lists 50, 100, 250 and 500 and marks the current one", async () => {
      render(<Paginator total={630} />)
      await userEvent.click(screen.getByRole("combobox"))
      const options = await screen.findAllByRole("option")
      expect(options.map((o) => o.textContent)).toEqual(["50", "100", "250", "500"])
      expect(screen.getByRole("option", { name: "250" })).toHaveAttribute("aria-selected", "true")
    })

    it("takes other sizes, as a Pick list does", async () => {
      render(<Paginator total={630} pageSize={150} pageSizeOptions={[50, 100, 150, 250]} />)
      await userEvent.click(screen.getByRole("combobox"))
      expect((await screen.findAllByRole("option")).map((o) => o.textContent)).toEqual(["50", "100", "150", "250"])
    })

    it("reports the new size, shows the new range and goes back to page 1", async () => {
      const onPageSizeChange = vi.fn()
      const onPageChange = vi.fn()
      render(
        <Paginator
          total={630}
          defaultPage={2}
          defaultPageSize={100}
          onPageSizeChange={onPageSizeChange}
          onPageChange={onPageChange}
        />,
      )
      expect(screen.getByText("101–200 of 630")).toBeInTheDocument()
      await userEvent.click(screen.getByRole("combobox"))
      await userEvent.click(await screen.findByRole("option", { name: "500" }))
      expect(onPageSizeChange).toHaveBeenCalledWith(500)
      expect(onPageChange).toHaveBeenCalledWith(1)
      expect(screen.getByText("1–500 of 630")).toBeInTheDocument()
    })

    it("does not report a page change when already on page 1", async () => {
      const onPageChange = vi.fn()
      render(<Paginator total={630} onPageChange={onPageChange} />)
      await userEvent.click(screen.getByRole("combobox"))
      await userEvent.click(await screen.findByRole("option", { name: "50" }))
      expect(onPageChange).not.toHaveBeenCalled()
    })

    it("is left out of the basic variant", () => {
      render(<Paginator variant="basic" total={630} pageSize={150} />)
      expect(screen.queryByRole("combobox")).not.toBeInTheDocument()
      expect(screen.queryByText("Items per page:")).not.toBeInTheDocument()
      expect(screen.getByText("1–150 of 630")).toBeInTheDocument()
      expect(screen.getByRole("navigation")).toHaveAttribute("data-variant", "basic")
    })
  })

  it("can be translated", () => {
    render(
      <Paginator
        total={630}
        labels={{
          navigation: "Paginación",
          itemsPerPage: "Elementos por página:",
          next: "Página siguiente",
          range: (from, to, total) => `${from}–${to} de ${total}`,
        }}
      />,
    )
    expect(screen.getByRole("navigation", { name: "Paginación" })).toBeInTheDocument()
    expect(screen.getByRole("combobox", { name: "Elementos por página:" })).toBeInTheDocument()
    expect(nav("Página siguiente")).toBeInTheDocument()
    expect(nav("First page")).toBeInTheDocument()
    expect(screen.getByText("1–250 de 630")).toBeInTheDocument()
  })

  it("keeps keyboard focus when the pressed button turns off at the end of the range", async () => {
    render(<Paginator total={400} pageSize={250} />)
    nav("Next page").focus()
    await userEvent.keyboard("{Enter}")
    expect(nav("Next page")).toBeDisabled()
    expect(nav("Previous page")).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    expect(nav("Previous page")).toBeDisabled()
    expect(nav("Next page")).toHaveFocus()
  })

  it("works as a controlled pager", async () => {
    function Controlled() {
      const [page, setPage] = useState(1)
      const [size, setSize] = useState(100)
      return <Paginator total={630} page={page} pageSize={size} onPageChange={setPage} onPageSizeChange={setSize} />
    }
    render(<Controlled />)
    await userEvent.click(nav("Next page"))
    expect(screen.getByText("101–200 of 630")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("combobox"))
    await userEvent.click(await screen.findByRole("option", { name: "500" }))
    expect(screen.getByText("1–500 of 630")).toBeInTheDocument()
  })
})
