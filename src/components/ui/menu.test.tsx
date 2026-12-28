import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Button } from "./button"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "./menu"

function Actions({ onRename = vi.fn(), onDelete = vi.fn() }) {
  return (
    <Menu>
      <MenuTrigger>Actions</MenuTrigger>
      <MenuContent>
        <MenuItem onClick={onRename} subtitle="Change the name" count={2}>
          Rename
        </MenuItem>
        <MenuItem disabled onClick={onDelete}>
          Delete
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}

describe("Menu", () => {
  it("opens from a trigger button and lists its items as a menu", async () => {
    render(<Actions />)
    const trigger = screen.getByRole("button", { name: "Actions" })
    expect(trigger).toHaveAttribute("aria-haspopup", "menu")
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()
    await userEvent.click(trigger)
    expect(await screen.findByRole("menu")).toBeInTheDocument()
    expect(screen.getAllByRole("menuitem")).toHaveLength(2)
  })

  it("uses any element as the trigger, such as an icon button with its own name", async () => {
    render(
      <Menu>
        <MenuTrigger render={<Button variant="icon" aria-label="More actions" />}>…</MenuTrigger>
        <MenuContent>
          <MenuItem>Rename</MenuItem>
        </MenuContent>
      </Menu>,
    )
    await userEvent.click(screen.getByRole("button", { name: "More actions" }))
    expect(await screen.findByRole("menuitem", { name: "Rename" })).toBeInTheDocument()
  })

  it("runs the item's action and closes the menu", async () => {
    const onRename = vi.fn()
    render(<Actions onRename={onRename} />)
    await userEvent.click(screen.getByRole("button", { name: "Actions" }))
    await userEvent.click(await screen.findByRole("menuitem", { name: /Rename/ }))
    expect(onRename).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()
  })

  it("works with the keyboard", async () => {
    const onRename = vi.fn()
    render(<Actions onRename={onRename} />)
    await userEvent.tab()
    await userEvent.keyboard("{Enter}")
    const first = await screen.findByRole("menuitem", { name: /Rename/ })
    // Opening with the keyboard focuses the first item.
    await vi.waitFor(() => expect(first).toHaveFocus())
    await userEvent.keyboard("{Enter}")
    expect(onRename).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()
  })

  it("closes with Escape", async () => {
    render(<Actions />)
    await userEvent.click(screen.getByRole("button", { name: "Actions" }))
    await screen.findByRole("menu")
    await userEvent.keyboard("{Escape}")
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()
  })

  it("does not run a disabled item", async () => {
    const onDelete = vi.fn()
    render(<Actions onDelete={onDelete} />)
    await userEvent.click(screen.getByRole("button", { name: "Actions" }))
    const item = await screen.findByRole("menuitem", { name: "Delete" })
    expect(item).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(item)
    expect(onDelete).not.toHaveBeenCalled()
  })

  it("shows the subtitle and count of an item", async () => {
    render(<Actions />)
    await userEvent.click(screen.getByRole("button", { name: "Actions" }))
    const item = await screen.findByRole("menuitem", { name: /Rename/ })
    expect(within(item).getByText("Change the name")).toBeInTheDocument()
    expect(within(item).getByText("2")).toBeInTheDocument()
  })

  it("does not open from a disabled trigger", async () => {
    render(
      <Menu>
        <MenuTrigger disabled>Actions</MenuTrigger>
        <MenuContent>
          <MenuItem>Rename</MenuItem>
        </MenuContent>
      </Menu>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Actions" }))
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()
  })

  it("names a group of items with its section label, and draws a separator", async () => {
    render(
      <Menu defaultOpen>
        <MenuTrigger>Actions</MenuTrigger>
        <MenuContent>
          <MenuGroup label="Manage">
            <MenuItem>Rename</MenuItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuItem>Delete</MenuItem>
        </MenuContent>
      </Menu>,
    )
    expect(await screen.findByRole("group", { name: "Manage" })).toBeInTheDocument()
    expect(document.querySelector("[data-slot=menu-separator]")).toBeInTheDocument()
  })

  describe("checkbox items", () => {
    it("toggles, reports the change, and keeps the menu open", async () => {
      const onCheckedChange = vi.fn()
      render(
        <Menu>
          <MenuTrigger>Columns</MenuTrigger>
          <MenuContent>
            <MenuCheckboxItem onCheckedChange={onCheckedChange}>Show owner</MenuCheckboxItem>
          </MenuContent>
        </Menu>,
      )
      await userEvent.click(screen.getByRole("button", { name: "Columns" }))
      const item = await screen.findByRole("menuitemcheckbox", { name: "Show owner" })
      expect(item).toHaveAttribute("aria-checked", "false")
      await userEvent.click(item)
      expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything())
      expect(screen.getByRole("menuitemcheckbox", { name: "Show owner" })).toHaveAttribute("aria-checked", "true")
      expect(screen.getByRole("menu")).toBeInTheDocument()
    })

    it("starts checked with defaultChecked", async () => {
      render(
        <Menu defaultOpen>
          <MenuTrigger>Columns</MenuTrigger>
          <MenuContent>
            <MenuCheckboxItem defaultChecked>Show owner</MenuCheckboxItem>
          </MenuContent>
        </Menu>,
      )
      expect(await screen.findByRole("menuitemcheckbox")).toHaveAttribute("aria-checked", "true")
    })
  })

  describe("radio items", () => {
    it("is a named group where choosing one reports its value", async () => {
      const onValueChange = vi.fn()
      render(
        <Menu>
          <MenuTrigger>Sort</MenuTrigger>
          <MenuContent>
            <MenuRadioGroup label="Sort by" defaultValue="name" onValueChange={onValueChange}>
              <MenuRadioItem value="name">Name</MenuRadioItem>
              <MenuRadioItem value="date">Date</MenuRadioItem>
            </MenuRadioGroup>
          </MenuContent>
        </Menu>,
      )
      await userEvent.click(screen.getByRole("button", { name: "Sort" }))
      expect(await screen.findByRole("group", { name: "Sort by" })).toBeInTheDocument()
      expect(screen.getByRole("menuitemradio", { name: "Name" })).toHaveAttribute("aria-checked", "true")
      await userEvent.click(screen.getByRole("menuitemradio", { name: "Date" }))
      expect(onValueChange).toHaveBeenCalledWith("date")
    })

    it("works controlled", async () => {
      render(
        <Menu defaultOpen>
          <MenuTrigger>Sort</MenuTrigger>
          <MenuContent>
            <MenuRadioGroup aria-label="Sort by" value="date">
              <MenuRadioItem value="name">Name</MenuRadioItem>
              <MenuRadioItem value="date">Date</MenuRadioItem>
            </MenuRadioGroup>
          </MenuContent>
        </Menu>,
      )
      expect(await screen.findByRole("menuitemradio", { name: "Date" })).toHaveAttribute("aria-checked", "true")
      expect(screen.getByRole("menuitemradio", { name: "Name" })).toHaveAttribute("aria-checked", "false")
    })
  })
})
