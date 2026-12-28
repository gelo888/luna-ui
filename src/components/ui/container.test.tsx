import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Container } from "./container"

describe("Container", () => {
  it("is a group named by its title, holding its content", () => {
    render(
      <Container title="Network">
        <p>Content</p>
      </Container>,
    )
    expect(screen.getByRole("group", { name: "Network" })).toContainElement(screen.getByText("Content"))
  })

  it("is not a group, and has no header, without a title", () => {
    const { container } = render(<Container>Content</Container>)
    expect(screen.queryByRole("group")).not.toBeInTheDocument()
    expect(container.querySelector("[data-slot=container-header]")).not.toBeInTheDocument()
  })

  it("is filled by default and takes a surface variant", () => {
    const { container, rerender } = render(<Container title="A" />)
    expect(container.querySelector("[data-slot=container]")).toHaveAttribute("data-variant", "filled")
    rerender(<Container title="A" variant="surface" />)
    expect(container.querySelector("[data-slot=container]")).toHaveAttribute("data-variant", "surface")
  })

  it("has a border on a surface container but not on a filled one, unless asked", () => {
    const border = (props: React.ComponentProps<typeof Container>) => {
      const { container, unmount } = render(<Container title="A" {...props} />)
      const has = container.querySelector("[data-slot=container]")!.hasAttribute("data-bordered")
      unmount()
      return has
    }
    expect(border({})).toBe(false)
    expect(border({ variant: "surface" })).toBe(true)
    expect(border({ bordered: true })).toBe(true)
    expect(border({ variant: "surface", bordered: false })).toBe(false)
  })

  it("makes a container inside a container nested, however deep", () => {
    const { container } = render(
      <Container title="Outer">
        <Container title="Middle">
          <Container title="Inner" />
        </Container>
      </Container>,
    )
    const [outer, middle, inner] = container.querySelectorAll("[data-slot=container]")
    expect(outer).not.toHaveAttribute("data-nested")
    expect(middle).toHaveAttribute("data-nested")
    expect(inner).toHaveAttribute("data-nested")
  })

  it("has no toggle unless collapsible", () => {
    render(<Container title="Network">Content</Container>)
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })

  describe("collapsible", () => {
    it("starts expanded, with a toggle named by the title", () => {
      render(
        <Container title="Network" collapsible>
          <p>Content</p>
        </Container>,
      )
      const toggle = screen.getByRole("button", { name: "Network" })
      expect(toggle).toHaveAttribute("aria-expanded", "true")
      expect(screen.getByText("Content")).toBeVisible()
    })

    it("hides and shows the content when the toggle is pressed", async () => {
      render(
        <Container title="Network" collapsible>
          <p>Content</p>
        </Container>,
      )
      const toggle = screen.getByRole("button", { name: "Network" })
      await userEvent.click(toggle)
      expect(toggle).toHaveAttribute("aria-expanded", "false")
      expect(screen.getByText("Content")).not.toBeVisible()
      await userEvent.click(toggle)
      expect(screen.getByText("Content")).toBeVisible()
    })

    it("can start collapsed, and keeps what was typed while collapsed", async () => {
      render(
        <Container title="Network" collapsible defaultCollapsed>
          <input aria-label="Name" defaultValue="a" />
        </Container>,
      )
      expect(screen.getByRole("button", { name: "Network" })).toHaveAttribute("aria-expanded", "false")
      await userEvent.click(screen.getByRole("button", { name: "Network" }))
      await userEvent.type(screen.getByLabelText("Name"), "b")
      await userEvent.click(screen.getByRole("button", { name: "Network" }))
      await userEvent.click(screen.getByRole("button", { name: "Network" }))
      expect(screen.getByLabelText("Name")).toHaveValue("ab")
    })

    it("reports changes, and works controlled", async () => {
      const onCollapsedChange = vi.fn()
      render(
        <Container title="Network" collapsible collapsed onCollapsedChange={onCollapsedChange}>
          <p>Content</p>
        </Container>,
      )
      await userEvent.click(screen.getByRole("button", { name: "Network" }))
      expect(onCollapsedChange).toHaveBeenCalledWith(false)
      expect(screen.getByText("Content")).not.toBeVisible()
    })

    it("names the toggle when there is no title", () => {
      render(<Container collapsible>Content</Container>)
      expect(screen.getByRole("button", { name: "Toggle section" })).toBeInTheDocument()
    })

    it("lets a nested container collapse on its own", async () => {
      render(
        <Container title="Outer" collapsible>
          <Container title="Inner" collapsible>
            <p>Inner content</p>
          </Container>
        </Container>,
      )
      await userEvent.click(screen.getByRole("button", { name: "Inner" }))
      expect(screen.getByText("Inner content")).not.toBeVisible()
      expect(screen.getByRole("button", { name: "Outer" })).toHaveAttribute("aria-expanded", "true")
    })
  })

  it("applies className and passes other attributes through", () => {
    render(<Container title="A" className="mt-4" data-testid="c" />)
    expect(screen.getByTestId("c")).toHaveClass("mt-4")
  })
})
