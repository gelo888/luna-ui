/** The Luna Fusion Figma file. */
export const FIGMA_FILE_URL = "https://www.figma.com/design/tGL9da9isTC4I7ZJxCbVU6/Luna-Fusion"

export type FigmaProp = { name: string; values: string[] }

export type ShowcaseComponent = {
  slug: string
  name: string
  /** The ❖ Components page in the Luna Figma file this component implements. */
  figmaPage: string
  /** Node id of that page, as used in a Figma URL (`node-id=60811-53419`). */
  figmaNodeId: string
  /** Public `L2-` component sets on that page, and the variant properties Figma gives them. */
  figmaSets: { name: string; props: FigmaProp[] }[]
  status: "planned" | "built"
}

const state = (...values: string[]): FigmaProp => ({ name: "State", values })

// The v1 slice. Figma data below comes from the decoded .fig file; an empty
// `figmaSets` means it still has to be read from Figma before building.
export const components: ShowcaseComponent[] = [
  {
    slug: "button",
    name: "Button",
    figmaPage: "Buttons",
    figmaNodeId: "60811-53419",
    figmaSets: [
      {
        name: "Button_Primary",
        props: [
          { name: "Dropdown", values: [] },
          { name: "Icon", values: [] },
          { name: "Size", values: [] },
          state("Default", "Hover", "Pressed", "Disabled", "Loading", "Focus"),
        ],
      },
      { name: "Button_Secondary", props: [state("Default", "Hover", "Pressed", "Disabled", "Focus")] },
      { name: "Button_Tertiary", props: [state("Default", "Hover", "Pressed", "Disabled", "Focus")] },
      { name: "Button_Destructive", props: [{ name: "Size", values: [] }, state()] },
      { name: "Button_Icon", props: [{ name: "Size", values: [] }, state()] },
    ],
    status: "planned",
  },
  {
    slug: "badge",
    name: "Badge",
    figmaPage: "Badges",
    figmaNodeId: "60811-53418",
    figmaSets: [
      {
        name: "Badge_Semantic",
        props: [
          { name: "Size", values: [] },
          { name: "Type", values: ["Informative", "Neutral", "Caution", "Positive", "Error"] },
        ],
      },
      { name: "Badge_Count", props: [state()] },
    ],
    status: "planned",
  },
  {
    slug: "checkbox",
    name: "Checkbox",
    figmaPage: "Checkbox",
    figmaNodeId: "461865-5566",
    figmaSets: [
      {
        name: "Checkbox",
        props: [{ name: "Condition", values: ["Unchecked", "Checked", "Indeterminate"] }, state()],
      },
    ],
    status: "planned",
  },
  {
    slug: "radio",
    name: "Radio",
    figmaPage: "Radio",
    figmaNodeId: "461865-5568",
    figmaSets: [{ name: "Radio", props: [{ name: "Condition", values: [] }, state()] }],
    status: "planned",
  },
  {
    slug: "switch",
    name: "Switch",
    figmaPage: "Switch",
    figmaNodeId: "460360-15103",
    figmaSets: [{ name: "Switch", props: [{ name: "Condition", values: ["Off", "On"] }, state()] }],
    status: "planned",
  },
  { slug: "input", name: "Input", figmaPage: "Input",
    figmaNodeId: "461865-5570", figmaSets: [], status: "planned" },
  { slug: "select", name: "Select", figmaPage: "Dropdown",
    figmaNodeId: "461865-5567", figmaSets: [], status: "planned" },
  { slug: "tabs", name: "Tabs", figmaPage: "Tabs",
    figmaNodeId: "61030-5052", figmaSets: [], status: "planned" },
  { slug: "tooltip", name: "Tooltip", figmaPage: "Tooltip",
    figmaNodeId: "60962-849", figmaSets: [], status: "planned" },
  {
    slug: "popover",
    name: "Popover",
    figmaPage: "Popover",
    figmaNodeId: "454349-3",
    figmaSets: [{ name: "Popover", props: [{ name: "Content", values: [] }] }],
    status: "planned",
  },
  {
    slug: "modal",
    name: "Modal",
    figmaPage: "Modal",
    figmaNodeId: "449348-71",
    figmaSets: [{ name: "Modal_Confirmation", props: [{ name: "Destructive", values: [] }] }],
    status: "planned",
  },
  {
    slug: "message",
    name: "Message",
    figmaPage: "Messages",
    figmaNodeId: "445432-640",
    figmaSets: [{ name: "Message", props: [state()] }],
    status: "planned",
  },
]

export function figmaPageUrl(component: ShowcaseComponent): string {
  return `${FIGMA_FILE_URL}?node-id=${component.figmaNodeId}`
}

export function getComponent(slug: string): ShowcaseComponent | undefined {
  return components.find((c) => c.slug === slug)
}
