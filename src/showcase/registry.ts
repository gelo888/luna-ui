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
  /** Where luna-ui differs from Figma, or where Figma was ambiguous. */
  notes?: string[]
  status: "planned" | "built"
}

const state = (...values: string[]): FigmaProp => ({ name: "State", values })
const size: FigmaProp = { name: "Size", values: ["Default", "Small"] }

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
        name: "L2-Button_Primary",
        props: [
          size,
          state("Default", "Hover", "Pressed", "Disabled", "Loading", "Focus"),
          { name: "Icon", values: ["True", "False"] },
          { name: "Dropdown", values: ["True", "False"] },
        ],
      },
      {
        name: "L2-Button_Secondary",
        props: [
          size,
          state("Default", "Hover", "Pressed", "Disabled", "Focus"),
          { name: "Icon", values: ["True", "False"] },
          { name: "Dropdown", values: ["True", "False"] },
        ],
      },
      {
        name: "L2-Button_Tertiary",
        props: [
          size,
          state("Default", "Hover", "Pressed", "Disabled", "Focus"),
          { name: "Icon", values: ["True", "False"] },
          { name: "Dropdown", values: ["True", "False"] },
        ],
      },
      { name: "L2-Button_Destructive", props: [size, state("Default", "Hover", "Pressed", "Disabled", "Loading", "Focus")] },
      { name: "L2-Button_Icon", props: [size, state("Default", "Hover", "Pressed", "Disabled", "Focus")] },
    ],
    notes: [
      "Figma names the sizes Default (32px) and Small (24px); there is no medium or large.",
      "Loading is only designed for Primary and Destructive, so the prop is not accepted on the other variants.",
      "Figma's Icon property becomes an icon passed as a child, and Dropdown becomes the `dropdown` prop.",
      "Figma has no text-only Tertiary and only one Focus variant per set. Focus is applied to every variant.",
      "Figma's focus ring is 2px outside the button; the icon-only ring has no offset and a 6px radius, which uses the legacy `radius/*` scale, so luna-ui rounds it to 8px.",
      "Small icon-only is 30px square in Figma (not 24px). The 40px hit target from the Figma docs is approximated with a 4px invisible margin.",
      "Disabled Destructive is neutral grey in Figma, not a faded red.",
      "Figma stores no transition durations; hover and press change instantly.",
    ],
    status: "built",
  },
  {
    slug: "badge",
    name: "Badge",
    figmaPage: "Badges",
    figmaNodeId: "60811-53418",
    figmaSets: [
      {
        name: "L2-Badge_Semantic",
        props: [
          { name: "Size", values: ["Default", "Small", "Extra small"] },
          { name: "Type", values: ["Informative", "Neutral", "Caution", "Positive", "Error"] },
        ],
      },
      {
        name: "L2-Badges-Feature Preview",
        props: [
          { name: "Size", values: ["Default", "Small", "Extra small"] },
          { name: "Type", values: ["Preview", "Private Preview", "Beta", "Debug"] },
        ],
      },
    ],
    notes: [
      "One Badge covers Figma's Badge_Semantic and Badges-Feature Preview sets, which differ only in color. Figma's Type is the `variant` prop.",
      "Not included yet: Badge_Count (different geometry, states and overflow; the only interactive badge), Badge_Tenant Type, Status_Indicator (marked legacy in Figma) and Severity_Indicator.",
      "Figma's docs only mention Default and Small, but the file also has Extra small, so luna-ui includes it. Heights are 26, 18 and 16px.",
      "The corner radius is 4px, not a pill, even though Figma's docs say 'pill badges'.",
      "Label type is Inter 600 at 12/16, 10/14 and 10/14 with 0.5 tracking, taken from Figma's text nodes. Luna's type scale has no matching style, and Figma's attached text styles disagree with the nodes.",
      "Labels are uppercase through CSS, so write them as normal text.",
      "The optional Sophos AI gradient icon is a brand asset and is left out. Any icon can still be passed as a child.",
      "Figma's token file also has an older, unused solid `color/badge/*` family. Only `color/badge/neutral/*` is used.",
    ],
    status: "built",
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
