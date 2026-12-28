"use client"

import { Copy, MoreHorizontal, Pencil, Settings, Share2, Trash2 } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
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
} from "@/components/ui/menu"
import {
  MenuHighlight,
  MenuRowContent,
  MenuTick,
  menuIndicatorClass,
  menuLabelClass,
  menuPanelLookClass,
  menuRowClass,
  menuSectionLabelClass,
  menuSeparatorClass,
} from "@/components/ui/menu-parts"
import { cn } from "@/lib/utils"

function Example({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-label-large text-on-surface-variant">{title}</h3>
      <div>{children}</div>
    </div>
  )
}

function Checkboxes() {
  const [owner, setOwner] = useState(true)
  const [site, setSite] = useState(false)
  return (
    <div className="space-y-2">
      <Menu>
        <MenuTrigger>Columns</MenuTrigger>
        <MenuContent>
          <MenuCheckboxItem checked={owner} onCheckedChange={setOwner}>
            Owner
          </MenuCheckboxItem>
          <MenuCheckboxItem checked={site} onCheckedChange={setSite} subtitle="Where it runs">
            Site
          </MenuCheckboxItem>
          <MenuCheckboxItem disabled>Severity</MenuCheckboxItem>
        </MenuContent>
      </Menu>
      <p className="text-body-small text-on-surface-variant">
        Owner: {String(owner)}, Site: {String(site)}
      </p>
    </div>
  )
}

function Radios() {
  const [sort, setSort] = useState("name")
  return (
    <div className="space-y-2">
      <Menu>
        <MenuTrigger>Sort</MenuTrigger>
        <MenuContent>
          <MenuRadioGroup label="Sort by" value={sort} onValueChange={setSort}>
            <MenuRadioItem value="name">Name</MenuRadioItem>
            <MenuRadioItem value="date">Date created</MenuRadioItem>
            <MenuRadioItem value="owner">Owner</MenuRadioItem>
          </MenuRadioGroup>
        </MenuContent>
      </Menu>
      <p className="text-body-small text-on-surface-variant">Sorted by: {sort}</p>
    </div>
  )
}

/*
 * Figma's Menu page shows every panel and row state laid out open. A real menu only exists while it is
 * open, so this gallery draws static rows and panels from the same shared styles (`menu-parts.tsx`) that
 * Menu and Select use. Hover and Pressed cannot be forced on a real row, so those two fills are applied
 * directly. The clickable menus further down are the real component.
 */
type StaticRowProps = {
  label?: string
  state?: "default" | "hover" | "pressed" | "selected" | "disabled"
  /** `single` has a check mark at the end when selected; `multiple` has a checkbox. */
  type?: "single" | "multiple"
  subtitle?: string
  count?: number
  icon?: React.ReactNode
  /** Shows the first match of this text in semi bold (Figma's Highlight property). */
  highlight?: string
}

function StaticRow({
  label = "Menu item",
  state = "default",
  type = "single",
  subtitle,
  count,
  icon,
  highlight,
}: StaticRowProps) {
  const selected = state === "selected"
  return (
    <div
      data-checked={selected ? "" : undefined}
      data-disabled={state === "disabled" ? "" : undefined}
      className={cn(
        menuRowClass,
        state === "hover" && "bg-surface-state-hover",
        state === "pressed" && "bg-surface-state-selected",
      )}
    >
      <MenuRowContent
        checkbox={type === "multiple"}
        icon={icon}
        subtitle={subtitle}
        count={count}
        label={
          <span className={menuLabelClass}>{highlight ? <MenuHighlight text={label} query={highlight} /> : label}</span>
        }
      />
      {type === "single" && selected && (
        <span className={menuIndicatorClass}>
          <MenuTick />
        </span>
      )}
    </div>
  )
}

function StaticPanel({ children }: { children: React.ReactNode }) {
  return <div className={cn(menuPanelLookClass, "w-full max-w-70")}>{children}</div>
}

function StaticLabel({ children }: { children: React.ReactNode }) {
  return <div className={menuSectionLabelClass}>{children}</div>
}

function StaticSeparator() {
  return <div role="separator" className={menuSeparatorClass} />
}

function Caption({ children }: { children: React.ReactNode }) {
  return <h4 className="text-label-small tracking-wide text-on-surface-variant uppercase">{children}</h4>
}

function Cell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Caption>{title}</Caption>
      {children}
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h3 className="text-label-large font-semibold text-on-surface">{title}</h3>
      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 xl:grid-cols-4">{children}</div>
    </section>
  )
}

function Gallery() {
  const states = [
    ["Default", "default"],
    ["Hover", "hover"],
    ["Pressed", "pressed"],
    ["Selected", "selected"],
  ] as const
  return (
    <div className="space-y-8">
      <Section title="Configuration">
        {(["single", "multiple"] as const).flatMap((type) =>
          states.map(([name, state]) => (
            <Cell key={`${type}-${state}`} title={`${name} - ${type}`}>
              <StaticRow state={state} type={type} />
            </Cell>
          )),
        )}
      </Section>

      <Section title="Properties — Menu Item">
        <Cell title="With count badge">
          <StaticRow count={10} />
        </Cell>
        <Cell title="With subtitle">
          <StaticRow subtitle="Subtitle text" />
        </Cell>
        <Cell title="With text highlight">
          <StaticRow label="Menu Item" highlight="Menu" />
        </Cell>
        <Cell title="With leading icon">
          <StaticRow icon={<Settings />} />
        </Cell>
      </Section>

      <Section title="Properties — Menu">
        <Cell title="With menu item only">
          <StaticPanel>
            <StaticRow />
            <StaticRow />
          </StaticPanel>
        </Cell>
        <Cell title="With menu item & subtitle">
          <StaticPanel>
            <StaticRow subtitle="Subtitle text" />
            <StaticRow subtitle="Subtitle text" />
          </StaticPanel>
        </Cell>
        <Cell title="With disabled option">
          <StaticPanel>
            <StaticRow />
            <StaticRow state="disabled" />
            <StaticRow />
          </StaticPanel>
        </Cell>
        <Cell title="With label and separator">
          <StaticPanel>
            <StaticLabel>Section label</StaticLabel>
            <StaticRow />
            <StaticRow />
            <StaticSeparator />
            <StaticLabel>Section label</StaticLabel>
            <StaticRow />
            <StaticRow />
          </StaticPanel>
        </Cell>
        <Cell title="Single select menu">
          <StaticPanel>
            <StaticRow state="selected" />
            <StaticRow />
          </StaticPanel>
        </Cell>
        <Cell title="Multi-select menu">
          <StaticPanel>
            <StaticRow type="multiple" state="selected" />
            <StaticRow type="multiple" state="selected" />
          </StaticPanel>
        </Cell>
        <Cell title="With separator only">
          <StaticPanel>
            <StaticRow />
            <StaticRow />
            <StaticSeparator />
            <StaticRow />
          </StaticPanel>
        </Cell>
      </Section>
      <p className="text-body-small text-on-surface-variant">
        Not built yet from this Figma page: the search field at the top of a menu (Autocomplete) and the sub-menu
        chevron. Search shows the matched-text highlight in its results menu.
      </p>

      <Section title="Examples — the menu opens from any trigger, not just a field">
        <Cell title="Closed">
          <Button variant="secondary" dropdown>
            Button
          </Button>
        </Cell>
        <Cell title="Open">
          <div className="space-y-1">
            <Button variant="secondary" dropdown>
              Button
            </Button>
            <StaticPanel>
              <StaticRow />
              <StaticRow />
            </StaticPanel>
          </div>
        </Cell>
        <Cell title="Open, with leading icon">
          <div className="space-y-1">
            <Button variant="secondary" dropdown>
              Button
            </Button>
            <StaticPanel>
              <StaticRow icon={<Settings />} />
              <StaticRow icon={<Settings />} />
            </StaticPanel>
          </div>
        </Cell>
      </Section>
    </div>
  )
}

export function MenuPreview() {
  return (
    <div className="space-y-10">
      <Gallery />
      <section className="space-y-4">
        <h3 className="text-label-large font-semibold text-on-surface">Try it — the real menu (click to open)</h3>
        <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          <Example title="Actions (default trigger: a secondary button with a chevron)">
            <Menu>
              <MenuTrigger>Actions</MenuTrigger>
              <MenuContent>
                <MenuItem>Rename</MenuItem>
                <MenuItem>Duplicate</MenuItem>
                <MenuItem>Move to folder</MenuItem>
                <MenuItem disabled>Archive</MenuItem>
              </MenuContent>
            </Menu>
          </Example>
          <Example title="Icon button trigger, with leading icons (every row has one)">
            <Menu>
              <MenuTrigger render={<Button variant="icon" aria-label="More actions" />}>
                <MoreHorizontal />
              </MenuTrigger>
              <MenuContent>
                <MenuItem icon={<Pencil />}>Rename</MenuItem>
                <MenuItem icon={<Copy />}>Duplicate</MenuItem>
                <MenuItem icon={<Share2 />}>Share</MenuItem>
                <MenuItem icon={<Trash2 />}>Delete</MenuItem>
              </MenuContent>
            </Menu>
          </Example>
          <Example title="Sections, a separator, subtitles and counts">
            <Menu>
              <MenuTrigger render={<Button variant="tertiary" dropdown />}>Filter</MenuTrigger>
              <MenuContent>
                <MenuGroup label="Status">
                  <MenuItem count={12}>Open</MenuItem>
                  <MenuItem count={4}>Resolved</MenuItem>
                </MenuGroup>
                <MenuSeparator />
                <MenuGroup label="Assigned">
                  <MenuItem subtitle="Only incidents you own">Me</MenuItem>
                  <MenuItem subtitle="Everyone on the team" count={30}>
                    Team
                  </MenuItem>
                </MenuGroup>
              </MenuContent>
            </Menu>
          </Example>
          <Example title="Checkbox rows (the menu stays open)">
            <Checkboxes />
          </Example>
          <Example title="Radio rows">
            <Radios />
          </Example>
          <Example title="Opens above, aligned to the end">
            <div className="flex justify-end">
              <Menu>
                <MenuTrigger>Actions</MenuTrigger>
                <MenuContent side="top" align="end">
                  <MenuItem>Rename</MenuItem>
                  <MenuItem>Duplicate</MenuItem>
                </MenuContent>
              </Menu>
            </div>
          </Example>
          <Example title="Long labels are cut off with an ellipsis">
            <Menu>
              <MenuTrigger>Actions</MenuTrigger>
              <MenuContent>
                <MenuItem subtitle="A second line that is also much too long to fit in two hundred and eighty pixels">
                  A very long menu item label that does not fit in the panel
                </MenuItem>
                <MenuItem>Short</MenuItem>
              </MenuContent>
            </Menu>
          </Example>
          <Example title="Disabled trigger">
            <Menu>
              <MenuTrigger disabled>Actions</MenuTrigger>
              <MenuContent>
                <MenuItem>Rename</MenuItem>
              </MenuContent>
            </Menu>
          </Example>
        </div>
      </section>
    </div>
  )
}
