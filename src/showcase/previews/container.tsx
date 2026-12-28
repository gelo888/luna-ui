"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Container } from "@/components/ui/container"

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-label-large text-on-surface-variant">{title}</h3>
      {children}
    </div>
  )
}

const Body = ({ children = "Content goes here. The container is as tall as its content." }: { children?: React.ReactNode }) => (
  <p className="text-body-medium text-on-surface">{children}</p>
)

function Controlled() {
  const [collapsed, setCollapsed] = useState(true)
  return (
    <div className="space-y-2">
      <Container title="Controlled" collapsible collapsed={collapsed} onCollapsedChange={setCollapsed}>
        <Body />
      </Container>
      <Button variant="secondary" onClick={() => setCollapsed((value) => !value)}>
        {collapsed ? "Expand" : "Collapse"} from outside
      </Button>
    </div>
  )
}

export function ContainerPreview() {
  return (
    <div className="space-y-6">
      <Section title="Filled (shadow, no border) and surface (flat, bordered)">
        <div className="grid gap-4 sm:grid-cols-2">
          <Container title="Filled">
            <Body />
          </Container>
          <Container title="Surface" variant="surface">
            <Body />
          </Container>
        </div>
      </Section>

      <Section title="`bordered` adds or removes the border">
        <div className="grid gap-4 sm:grid-cols-2">
          <Container title="Filled, bordered" bordered>
            <Body />
          </Container>
          <Container title="Surface, no border" variant="surface" bordered={false}>
            <Body />
          </Container>
        </div>
      </Section>

      <Section title="No title">
        <Container>
          <Body>A container with no title is only a padded surface.</Body>
        </Container>
      </Section>

      <Section title="Nested: a container inside a container gets the smaller title, as many levels as needed">
        <Container title="Network">
          <Body />
          <Container title="Firewall" variant="surface">
            <Body />
            <Container title="Rules" variant="surface">
              <Body>Three levels deep.</Body>
            </Container>
          </Container>
        </Container>
      </Section>

      <Section title="Collapsible (expanded by default; the button is named by the title)">
        <div className="space-y-4">
          <Container title="Expanded" collapsible>
            <Body />
          </Container>
          <Container title="Starts collapsed" collapsible defaultCollapsed variant="surface">
            <Body />
          </Container>
          <Container title="Parent" collapsible>
            <Container title="Nested and collapsible" collapsible variant="surface">
              <Body />
            </Container>
          </Container>
          <Container collapsible>
            <Body>No title, so the toggle sits alone at the right.</Body>
          </Container>
        </div>
      </Section>

      <Section title="Controlled">
        <Controlled />
      </Section>
    </div>
  )
}
