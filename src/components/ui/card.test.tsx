import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Card } from "./card"

describe("Card", () => {
  it("shows its title, description and content", () => {
    render(
      <Card title="Slack" description="Send alerts to a channel">
        <p>Connected</p>
      </Card>,
    )
    expect(screen.getByText("Slack")).toBeVisible()
    expect(screen.getByText("Send alerts to a channel")).toBeVisible()
    expect(screen.getByText("Connected")).toBeVisible()
  })

  it("is not a button unless it is interactive", () => {
    render(<Card title="Slack" />)
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })

  it("renders leading, badge, trailing, tags, media and footer in their slots", () => {
    const { container } = render(
      <Card
        title="Slack"
        leading={<span>logo</span>}
        badge={<span>3</span>}
        trailing={<span>Active</span>}
        tags={<span>chat</span>}
        media={<span>glyph</span>}
        description="Text"
        footer={<button>Open</button>}
      >
        <p>Body</p>
      </Card>,
    )
    for (const text of ["logo", "3", "Active", "chat", "glyph", "Open"]) expect(screen.getByText(text)).toBeInTheDocument()
    expect(container.querySelector("[data-slot=card-footer]")).toContainElement(screen.getByRole("button", { name: "Open" }))
  })

  it("puts a rule under the header only when there is content or a footer", () => {
    const { container, rerender } = render(<Card title="Slack" />)
    expect(container.querySelector("[data-slot=card-header]")).not.toHaveClass("border-b")
    rerender(<Card title="Slack">Body</Card>)
    expect(container.querySelector("[data-slot=card-header]")).toHaveClass("border-b")
  })

  it("separates two bodies with a rule only when divider is set", () => {
    const { rerender } = render(
      <Card title="Slack">
        <p>One</p>
        <p>Two</p>
      </Card>,
    )
    expect(screen.queryByRole("separator")).not.toBeInTheDocument()
    rerender(
      <Card title="Slack" divider>
        <p>One</p>
        <p>Two</p>
      </Card>,
    )
    expect(screen.getAllByRole("separator")).toHaveLength(1)
  })

  it("shows a drag handle only with moveIcon", () => {
    const { container, rerender } = render(<Card title="Slack" />)
    expect(container.querySelector("svg")).not.toBeInTheDocument()
    rerender(<Card title="Slack" moveIcon />)
    expect(container.querySelector("svg")).toBeInTheDocument()
  })

  describe("interactive", () => {
    it("is a button that calls onClick with the mouse, Enter and Space", async () => {
      const onClick = vi.fn()
      render(<Card title="Saved prompt" interactive onClick={onClick} />)
      const card = screen.getByRole("button")
      await userEvent.click(card)
      expect(onClick).toHaveBeenCalledTimes(1)
      expect(card).toHaveFocus()
      await userEvent.keyboard("{Enter}")
      await userEvent.keyboard(" ")
      expect(onClick).toHaveBeenCalledTimes(3)
    })

    it("exposes selected as aria-pressed", () => {
      const { rerender } = render(<Card title="Saved prompt" interactive />)
      expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "false")
      rerender(<Card title="Saved prompt" interactive selected />)
      expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true")
      expect(screen.getByRole("button")).toHaveAttribute("data-selected")
    })

    it("does not react to keys pressed inside it", async () => {
      const onClick = vi.fn()
      render(
        <Card title="Saved prompt" interactive onClick={onClick}>
          <input aria-label="Name" />
        </Card>,
      )
      screen.getByLabelText("Name").focus()
      await userEvent.keyboard(" ")
      await userEvent.keyboard("{Enter}")
      expect(onClick).not.toHaveBeenCalled()
    })
  })

  describe("list card", () => {
    it("is always interactive and has only a header", () => {
      const { container } = render(<Card variant="list-card" title="Saved prompt" description="Summarize this page" />)
      expect(screen.getByRole("button")).toHaveAttribute("data-variant", "list-card")
      expect(container.querySelector("[data-slot=card-content]")).not.toBeInTheDocument()
      expect(container.querySelector("[data-slot=card-header]")).not.toHaveClass("border-b")
    })
  })

  describe("loading", () => {
    it("hides the content and is marked busy", () => {
      render(
        <Card title="Slack" description="Hidden while loading" loading footer={<button>Open</button>}>
          <p>Body</p>
        </Card>,
      )
      expect(screen.queryByText("Slack")).not.toBeInTheDocument()
      expect(screen.queryByText("Body")).not.toBeInTheDocument()
      expect(screen.queryByRole("button", { name: "Open" })).not.toBeInTheDocument()
      expect(screen.getByText("Loading")).toBeInTheDocument()
      expect(document.querySelector("[data-slot=card]")).toHaveAttribute("aria-busy", "true")
    })
  })

  it("applies className and passes other attributes through", () => {
    render(<Card title="Slack" className="mt-4" data-testid="card" data-dragging="" />)
    expect(screen.getByTestId("card")).toHaveClass("mt-4")
    expect(screen.getByTestId("card")).toHaveAttribute("data-dragging")
  })
})
