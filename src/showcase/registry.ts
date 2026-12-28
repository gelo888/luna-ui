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
        name: "L2-Checkbox",
        props: [{ name: "Condition", values: ["Unchecked", "Checked", "Indeterminate"] }, state("Default", "Hover", "Disabled")],
      },
    ],
    notes: [
      "One set with nine variants. Condition is `checked` plus an `indeterminate` prop (Base UI has no `checked=\"indeterminate\"`). State is CSS and ARIA only. Label and Description are Figma's boolean properties; luna-ui takes `label` (required, as Figma's docs say never to use a checkbox without one) and an optional `description`.",
      "Figma has no Focus variant. luna-ui uses Button's ring (2px solid primary, 2px offset) around the box. Confirm against design.",
      "The label and description text nodes store other numbers than their text style (body/medium for both). luna-ui follows the stored numbers: label/large (14/20 Medium) for the label and body/small (12/16 Regular) for the description. The stored description letter spacing is 0.4px, but body/small is 0px.",
      "Hover: the stroke goes from 1.5px to 2px (on-surface when unchecked). Checked and indeterminate also get Figma's `halo`, a 2px primary-container ring 1px outside the box. Hovering the label counts as hovering the box.",
      "Disabled: the box, the label and the description are all dimmed to opacity 0.6, and the unchecked fill becomes surface-container-low. A checked box's check mark is dimmed again, as in Figma.",
      "The check mark is Figma's own 9x7 vector, drawn inline, not a Lucide icon. The dash is an 8x2 rectangle.",
      "Not included yet: a checkbox group (Base UI's `CheckboxGroup`) with its error message.",
      "In Dark mode `color/primary` and `color/primary/container` are the same value (#9dafda), so the hover halo shows as a 1px gap and a ring of the fill colour.",
    ],
    status: "built",
  },
  {
    slug: "radio",
    name: "Radio",
    figmaPage: "Radio",
    figmaNodeId: "461865-5568",
    figmaSets: [
      {
        name: "L2-Radio",
        props: [{ name: "Condition", values: ["Unselected", "Selected"] }, state("Default", "Hover", "Disabled")],
      },
    ],
    notes: [
      "One set with six variants, and it designs only a single radio. luna-ui adds `RadioGroup` (Base UI's group) because a radio means nothing alone. The group stacks its radios vertically with 8px (spacing/xsmall) between them; Figma gives no value, so this is a guess. `className` overrides it.",
      "Figma has no group label and no group error message. Name the group with `aria-label` or `aria-labelledby`. The error message needs Message, which is not built.",
      "Radio takes `label` (required) and an optional `description`, like Checkbox. Condition is Base UI's checked state, State is CSS and ARIA only.",
      "Figma has no Focus variant. luna-ui uses Button's ring (2px solid primary, 2px offset) around the circle. Confirm against design.",
      "The label and description text nodes store other numbers than their text style (body/medium for both). luna-ui follows the stored numbers, as in Checkbox: label/large (14/20 Medium) for the label and body/small (12/16 Regular) for the description.",
      "Hover: the stroke goes from 1.5px to 2px (on-surface when unselected). A selected radio also gets Figma's `halo`, a 2px primary-container ring 1px outside the circle with radius 10px (8px `corner/small` plus the stroke). Its position is assumed centered, because the spec does not print it. Hovering the label counts as hovering the circle.",
      "Disabled: the circle, the label and the description are dimmed to opacity 0.6, and the unselected fill becomes surface-container-low. The 10px dot is not dimmed again.",
      "Info icon: the `info` prop (see Popover). Figma also shows it in the Selected variant with a hover fill of #000000, which looks like an unbound leftover.",
    ],
    status: "built",
  },
  {
    slug: "switch",
    name: "Switch",
    figmaPage: "Switch",
    figmaNodeId: "460360-15103",
    figmaSets: [
      {
        name: "L2-Switch",
        props: [{ name: "Condition", values: ["Off", "On"] }, state("Default", "Hover", "Disabled", "Pressed")],
      },
    ],
    notes: [
      "One set with eight variants. Condition is Base UI's checked state, State is CSS and ARIA only, including Pressed (`:active`). Label and Description are Figma's boolean properties; luna-ui takes `label` (required, as Figma's docs say never to use a switch without one) and an optional `description`, like Checkbox and Radio.",
      "Figma's Pressed variants also drop the label and description. luna-ui treats that as an artefact and keeps them.",
      "Figma has no Focus variant. luna-ui uses Button's ring (2px solid primary, 2px offset) around the track. Confirm against design.",
      "The label uses Figma's text style, label/large (14/20 Medium). The description's node stores 12/16 while its style says body/medium (14/20), so luna-ui follows the stored numbers: body/small, as in Checkbox and Radio.",
      "The track is 36x20 and the thumb is 14px. The spec does not print the thumb's position, so luna-ui assumes 3px from the track's edge (centered vertically), the same size when pressed, and a 150ms ease-out animation that is luna-ui's own, because Figma has no motion spec. It slides the thumb and eases the track's fill, stroke and the 2px hover stroke; the halo and state layer appear at once. It is turned off for `prefers-reduced-motion`.",
      "Hover and Pressed: the stroke goes from 1.5px to 2px, drawn as an inset shadow so the thumb does not shift (on-surface when off). An on-switch also gets Figma's `halo`, a 2px primary-container ring 1px outside the track, and a state layer over the track and thumb: primary-hover (10% black) on hover, primary-pressed (20% black) when pressed. An off-switch fills with surface-container-high-hover when pressed.",
      "Disabled: no opacity on the track. The off track becomes surface-container-low with an outline-variant stroke and thumb; the on track becomes surface-container-highest. The label and description are dimmed to 0.6.",
      "Info icon: the `info` prop (see Popover). Not included yet: Figma's \"3 of 5\" count for a switch that controls a group is page content, not part of the component.",
    ],
    status: "built",
  },
  {
    slug: "input",
    name: "Input",
    figmaPage: "Input",
    figmaNodeId: "461865-5570",
    figmaSets: [
      {
        name: "_Field (internal)",
        props: [
          {
            name: "State",
            values: ["Default", "Hover", "Focus", "Error", "Error + Focus", "Success", "Disabled", "Read-only"],
          },
          { name: "Filled", values: ["True", "False"] },
        ],
      },
    ],
    notes: [
      "Figma's public text input (L2-Text-Input) is one internal `_Field` instance, so there is no separate label or message component. luna-ui's Input renders the floating label, helper text, error and success message itself, through props.",
      "Helper icon: the `info` prop (see Popover). Not included yet: Count input, Password, Search and Text area (separate components), the clear button (Figma's docs say it is not available on text inputs), and `_Field-Small`, the 32px internal field with no label.",
      "Formatted input has no component in Figma. It is a text input with a mask, which luna-ui can add later as a behavior.",
      "Focus is a 3px inside border, not the offset ring Buttons use, and the content does not shift.",
      "The label sits inside the field at 14px and floats onto the top border at 12px once the field is focused or filled. The placeholder only appears while focused.",
      "Fluid width between `size/control/min-width` (200px) and `size/control/max-width` (500px). One doc paragraph says 180–640, which contradicts Luna's own tokens.",
      "Figma reserves room for the messages under the field. luna-ui only renders that space when there is a message, so adding an error moves what is below it.",
      "Figma's Success state has a green message but no green border or icon, and luna-ui follows that.",
      "Many text nodes in Figma store stale font sizes, so the text styles were used: body/medium (14/20) for the value and label, label/medium (12/16) for the floated label, and body/small (12/16) for messages.",
    ],
    status: "built",
  },
  {
    slug: "select",
    name: "Select",
    figmaPage: "Dropdown",
    figmaNodeId: "461865-5567",
    figmaSets: [
      { name: "L2-Dropdown", props: [] },
      { name: "L2-Dropdown-Small", props: [] },
    ],
    notes: [
      "Figma calls this the Dropdown (the page, its docs and `L2-Dropdown`); luna-ui keeps the name Select, as the first-slice list does. It combines the page's two sets and the menu they open, `L2-Input-Menu` on the Menu page (with its parts `_Menu Item`, `_Menu Section Label`, `_Menu Separator` and `_Menu Empty`). Neither field set has variant properties: both are built on `_Field` and `_Field-Small`, internal parts on the Input page.",
      "`size=\"default\"` is L2-Dropdown: the 40px field with the same floating label, helper text, error and success as Input (`label` required, `required`, `helperText`, `error`, `success`, `invalid`, `disabled`). `size=\"small\"` is L2-Dropdown-Small: 32px with no label (so `aria-label` is required), `placeholder`, `leadingIcon` and `clearable`, and none of the messages. Figma draws the small field with Default, Hover, Focus and Disabled only.",
      "Options are data, not JSX: `options` is an array of options (`value`, `label`, `subtitle`, `count`, `icon`, `disabled`), `{ type: \"section\", label, options }` and `{ type: \"separator\" }`. Base UI needs the value-to-label map to show the chosen label while the menu is closed, and the array lets luna-ui warn (in development) when only some options have an icon, which Figma's docs forbid. Values are strings.",
      "Multi-select is `multiple`, not a variant, as Figma's docs say. The menu rows get a 16px checkbox drawn in the row (Figma's Multiple type), the menu stays open while choosing, and the field shows the label of one chosen option or \"n selected\" (`formatSelected` translates it). Figma's \"Helper text to say multiple selections are allowed\" is the consumer's `helperText`.",
      "The menu opens below the field at the field's width, 4px away (Figma draws it 280px wide with no gap; its docs say it is anchored under the trigger). The panel has a 1px `border/outline-variant` border, a 6px radius (the older `radius/medium`, so `rounded-[6px]`) and 8px padding above and below, as in the file. It also has Luna's elevation level 2 shadow, which the file does not draw: added so it separates from the content under it.",
      "Menu rows (36px): label in body/medium, the selected row in label/large with a check at the end (single) or a checked box (multiple); subtitle, count badge (neutral, label/small-emphasized) and a 24px leading icon are optional. Hover is `surface/state/hover`, Selected and Pressed are `surface/state/selected`, and Disabled is `surface/container/low` with the text, count and check at 0.6 opacity. The subtitle's node stores 12px against a body/medium style, and Figma draws it at body/medium (14/20, the same size as the label, so a row with a subtitle is 58px), so luna-ui follows the style. Section labels are label/medium-emphasized and the separator has 4px above and below its line.",
      "Not included yet: the search field Figma can put at the top of the menu (`L2-Search`, not built; the docs say to use Autocomplete when typing helps), matched-text highlight (built for Search's results menu; Menu and Select do not use it), the chevron for a sub-menu, the helper icon (waiting on the Tooltip or Popover decision), skeleton rows while options load, and the empty-row text appearing in a browser (checked only in jsdom, where Base UI never positions an empty popup).",
      "Figma has no focus ring for the small field. luna-ui gives it Input's 3px inside border; the default field uses it too. The chevron does not rotate when open, as in Figma.",
    ],
    status: "built",
  },
  { slug: "tabs", name: "Tabs", figmaPage: "Tabs",
    figmaNodeId: "61030-5052", figmaSets: [], status: "planned" },
  {
    slug: "tooltip",
    name: "Tooltip",
    figmaPage: "Tooltip",
    figmaNodeId: "60962-849",
    figmaSets: [{ name: "L2-Tooltip", props: [] }],
    notes: [
      "One set with one variant, so there is no `variant` or `size`: a 4px-radius pill with 8px by 4px padding, `surface/emphasis` fill and `on-surface/emphasis` label-large text. It has no arrow, so luna-ui draws none.",
      "`<Tooltip content=\"Delete\"><Button variant=\"icon\" aria-label=\"Delete\" /></Tooltip>`: it wraps one focusable element. Placement is above the trigger, centered, 4px away, as in Figma's docs; `side` can be bottom, left or right, and it flips or slides to stay on screen.",
      "Timing follows the docs: opens after 300ms on hover, closes 100ms after the pointer leaves, opens at once on keyboard focus, stays open while the pointer is on it, and closes with Esc. There is no provider. Base UI's default hover delay is 600ms with no close delay, so both are set here.",
      "Base UI sets neither `role=\"tooltip\"` nor `aria-describedby`; Figma's docs ask for both, so luna-ui adds them (an id on the popup, referenced from the trigger). Base UI also never shows tooltips on touch screens.",
      "Figma's text node stores 12/16 but its style is label/large (14/20 Medium); luna-ui follows the style, since the docs say nothing else.",
      "The 100ms fade and the 320px maximum width are luna-ui's own: Figma has no motion spec and no width limit. The docs only ask that any fade respects reduced motion, which it does.",
      "The info icon on Input, Checkbox, Radio and Switch is a Popover (the `info` prop), as Base UI's docs advise for an info icon that opens something; the Popover shows this Tooltip as its \"More info\" label.",
    ],
    status: "built",
  },
  {
    slug: "popover",
    name: "Popover",
    figmaPage: "Popover",
    figmaNodeId: "454349-3",
    figmaSets: [
      { name: "L2-Popover", props: [{ name: "Content", values: ["Default", "With header", "With multi", "With tags"] }] },
    ],
    notes: [
      "`<Popover label title children sections icon trigger tooltip side open defaultOpen onOpenChange className>`, built on Base UI Popover. `label` is required: it is the trigger's `aria-label` (the docs ask for a real one) and names a panel that has no `title`. Figma's Content property is not a prop: Default is `children`, With header adds `title`, With multi is `sections` (`{ title, children }` each; it replaces `title` and `children`), and With tags is chips as `children` (the spec expands them as `L2-Filter_Chip` instances).",
      "The default trigger is a small icon Button (30px, 16px glyph) with the Info icon; `icon` swaps the glyph, and `trigger` takes any one focusable element (the docs say the trigger is \"typically an icon button\"). Figma's example frames do not print the trigger's size, so the small icon Button is an assumption. Base UI sets `aria-haspopup=\"dialog\"`, `aria-expanded` and `aria-controls`; the panel is `role=\"dialog\"`, named by its `title` or else by `label`.",
      "Behavior follows the docs: it opens on click only (never on hover or focus), closes on Esc, an outside click or the trigger, and one is open at a time (an outside click on another trigger closes the first). Focus moves into the panel, and back to the trigger on close. Above the trigger, centred, 4px away; it flips below only when there is no room and slides to stay on screen (Base UI's collision handling), as the Tooltip does.",
      "The hover label (\"More info\", the same 300ms and 100ms timing as Tooltip) is luna-ui's Tooltip on the trigger; `tooltip` rewords it or `false` removes it. It is turned off while the panel is open so the two do not overlap. Turning `tooltip` on or off after the first render remounts the trigger.",
      "Panel: 280px wide (246px of content, as Figma's text boxes are; `className` overrides the width, and Figma's With tags is 300px), 16px padding, 1px `outline/variant` border, `corner/extra-small` 4px, `surface/container/lowest`. Figma's drop shadow (0 2px 8px at 10% black) has no token, so it is written out. Header is title/small-emphasized (Semi Bold 14/20) in `on-surface`, 4px above the body; the body is body/medium in `on-surface/variant` (the nodes store 12px; the style wins). Multi sections are 12px apart, each with a 2px gap between its header and text. The 100ms fade is luna-ui's own (Figma has no motion), off for reduced motion. No arrow and no close button: Figma draws neither.",
      "`info` on Input, Checkbox, Radio and Switch (Figma's helper icon and info icon) is this Popover: `info={{ label, title, children }}` (or `sections`). It takes Popover's content props plus `label`, `side` and `className`, and a bare icon trigger: 18px after the label in Checkbox, Radio and Switch (4px gap), 14px in Input, where it floats with the label onto the border. It sits outside the `<label>`, so opening it does not toggle the control, and it stays usable when the control is disabled. The Tooltip's \"More info\" label shows on it. Figma's icon is Material; luna-ui uses Lucide's Info. The Input's label zone no longer takes clicks of its own (it already ignored them), only the icon does. Select has the same Helper icon in Figma and does not take `info` yet.",
      "Not included: a close button inside the panel (Base UI has `Popover.Close`; Figma draws none), an arrow, and a width for With tags (300px in Figma; pass `className`).",
    ],
    status: "built",
  },
  {
    slug: "modal",
    name: "Modal",
    figmaPage: "Modal",
    figmaNodeId: "449348-71",
    figmaSets: [
      { name: "L2-Modal_Confirmation", props: [{ name: "Destructive", values: ["No", "Yes"] }] },
      { name: "L2-Modal_Passive", props: [{ name: "Size", values: ["Small", "Medium", "Large"] }] },
      { name: "L2-Modal_Transaction", props: [{ name: "Size", values: ["Small", "Medium", "Large"] }] },
    ],
    notes: [
      "Only `L2-Modal_Confirmation` is a public set on the Modal page. `L2-Modal_Passive` and `L2-Modal_Transaction` are on the hidden Internal Only Canvas, but the page's docs and example frames present all three as public families, so one `Modal` takes `variant` `confirmation` (default), `passive` or `transaction`, as chosen. They share the internal `_Modal Header`, `_Modal Footer`, `_Modal Body` and `_Modal Acknowledgement` sets. `pnpm spec Modal` does not list Passive and Transaction (they are not on the page): read them by node id (449470-111914 and 449480-111563).",
      "`<Modal title children open defaultOpen onOpenChange variant size confirm cancel destructive leftActions helpLink acknowledgement onBack backLabel closeLabel className>`, built on Base UI Dialog. `size` is `small` (480px), `medium` (640px) or `large` (1120px); a confirmation is small only (the type allows nothing else). A confirmation has no Close icon (the docs say not to add one); passive and transaction have it (a 32px icon Button, as in the header). It is a plain dialog, not an alert dialog, because the docs let Esc and the scrim dismiss every family. A confirmation and a passive modal are described by their body text (`aria-describedby`); a transaction is not, because the description would be its whole form.",
      "The footer is props for the known slots, as chosen, not a free slot: `confirm` (`{ label, onClick, loading, disabled }`: primary, or destructive with `destructive`; it does not close the modal, so the screen sets `open` to false when its work is done), `cancel` (`{ label, onClick }`, a secondary button that closes the modal and defaults to \"Cancel\", \"Dismiss\" on a passive modal; `false` removes it), `leftActions` (your tertiary Buttons, followed by Figma's 1x24 divider), `helpLink` (`{ label, href }` with Figma's help icon) and `acknowledgement` (`{ label, checked, onCheckedChange }`, a Checkbox in a row above the footer, outside the scrolling body, as the docs ask). A passive modal has no `confirm` (Figma gives it one Dismiss action). Figma's hidden `Show Second Primary` is left out: the docs ask for one Secondary and one Primary. Figma's `Arrow` (\"anchored to top of screen\") is left out: the docs do not explain it.",
      "Layout: 12px radius (`corner/medium`), 1px `outline/variant` border, `surface/container/lowest`, and Figma's drop shadow (0 2px 8px at 10%, which has no token). Header: 24px sides and 16px top and bottom, headline title/medium-emphasized (Semi Bold 16/24) on one line with an ellipsis, and a 1px divider under it. Body: 24px padding, body/medium in `on-surface/variant`, scrolling when taller than the screen (the panel stays within the viewport; the header, acknowledgement and footer stay). Footer: 24px sides, 16px above, 24px below, 16px gaps, the Cancel and confirm group at the far right. Footer `State=Scrolled` is built as a top divider on the footer while the body overflows. Figma's Header `State=Scrolled` (the divider hidden, and with Back a shadow) is not built: the header divider is always shown.",
      "`onBack` shows Figma's Back row (`Back=True`): a Back link above the headline at the left, the Close icon on the same line at the right, and the headline under them. Back is for a Medium or Large modal that replaces the first (the screen swaps its `open` props); it is not Cancel or Close. To stack a Small modal over a Medium or Large one, render the second `<Modal>` inside the first one's children: Base UI nests them, leaves out the second backdrop so the first stays visible, and Esc or the scrim closes only the top one; the first modal's state is kept. luna-ui dims the first modal slightly while another is on top of it (its own). Do not stack a Medium or Large, and do not nest a third.",
      "A long headline is cut with an ellipsis and the browser's own tooltip (`title`) shows the whole text, set when the pointer enters and only while it is truncated. The docs ask for a Tooltip, but luna-ui's Tooltip needs a focusable element and a title is not; screen readers always read the whole title.",
      "The scrim is `color/scrim` at 32%, which is luna-ui's own: Figma shows no scrim or its opacity. The 150ms fade and scale are luna-ui's own too, off for reduced motion. The page behind is inert, focus stays inside while it is open and returns to the control that opened it, and the modal is under toasts and popovers (z-40 against their z-50), so a toast raised from a modal shows over it. The acknowledgement uses Checkbox's label style (label/large), where Figma sets it in body/medium Regular. Left for later: full-page modal and the sidesheet (separate pieces in the decision tree), and an unsaved-changes helper.",
    ],
    status: "built",
  },
  {
    slug: "message",
    name: "Message",
    figmaPage: "Messages",
    figmaNodeId: "445432-640",
    figmaSets: [
      {
        name: "L2-Validation Message",
        props: [
          { name: "State", values: ["Info", "Caution", "Error", "Success"] },
          { name: "Style", values: ["Inline message", "Sectional banner"] },
        ],
      },
      {
        name: "L2-Message",
        props: [
          { name: "State", values: ["Info", "Error", "Caution", "Success"] },
          { name: "CTA", values: ["TwoButtons"] },
        ],
      },
      { name: "L2-Toast", props: [{ name: "Type", values: ["Success", "Info", "Error"] }] },
    ],
    notes: [
      "Figma's Messages page has three public sets, built as three components as chosen: `ValidationMessage` (`L2-Validation Message`), `Message` (`L2-Message`, the page banner) and `Toast` (`L2-Toast`). They share `message-parts.tsx` (internal): the four states and their icons, `_Message Button` and `_Message Dismiss`. The page's other internal set, `_Inline Icon`, is the validation message's icon. `Message` is the registry's name for the whole page.",
      "ValidationMessage: `variant` `inline` (default) or `sectional` (Figma's Style: Inline message, Sectional banner) and `state` `info` (default), `caution`, `error` or `success`. `children` is the text; a sectional banner also takes `items` (the bullet list) and `link` (one `{ label, href }` at the end of the text, underlined, a thicker line on hover, the banner's text colour). `onRetry` and `retryLabel` (Retry, error only, as in Figma) render a small tertiary Button at the end. `loading` (a sectional `info` banner only, as the docs say; ignored elsewhere, so a dynamic `state` still compiles, and likewise `onRetry` outside an error) swaps the icon for a 16px spinner and sets `role=\"status\"` and `aria-busy`. Figma's `Icon` property exists only to turn the icon off for loading, so it is not a prop. Left out, as chosen: the `Toggle` property (a Switch under a sectional banner); the screen places a Switch under the banner.",
      "ValidationMessage look: inline is a 16px icon box (20px line), 4px gap, body/medium-emphasized (Inter Medium: the style wins over the docs' \"semi bold\"), no background. Sectional adds a `*/container` fill, `corner/small` 8px (Figma's `radius/large`), 12px sides and 8px top and bottom. The info message is grey (`status/info/*`), as Figma draws it; the others use `on/*/container` text. It has no role of its own (the docs ask for `role=\"alert\"` only when an error appears after the person acts, so pass `role`) and takes `aria-describedby` through `id`. The bullet list is a real `<ul>` with `list-inside list-disc`, which wraps under the bullet as Figma's \"• \" text does.",
      "Message: `state` `info` (default), `error`, `caution` or `success`, `title` (required) and `children` (the supporting text). `actions` is up to two `{ label, onClick }` buttons (Figma's CTA TwoButtons, `_Message Button`: 26px, 4px radius, an outline in `*/stroke` that darkens to `*/border` on hover, a 10% overlay when pressed). `onDismiss` shows the ✕ (Figma's `Show close`; the docs say every banner has one, so it is the screen's choice) and `dismissLabel` names it (default \"Dismiss\"). The banner does not hide itself. Look: 6px radius (the older `radius/medium`, written `rounded-[6px]`), 16px and 12px padding, 12px gap, `*/container` fill, 1px `*/border` (success uses `success/stroke`, as the file draws it), 20px icon, title label/large-emphasized in the state colour, text body/medium in `on-surface`. Stacking order and the three-banner maximum are the screen's job.",
      "Toast: `<Toaster />` mounted once (the Showcase mounts it in the root layout), then `toast.success(title, options)`, `toast.info(title, options)`, `toast.error(title, options)` and `toast.dismiss(id?)` from anywhere, even outside React (Base UI's global toast manager). Options: `description` (may hold a link), `id`, and on success and info `action` (`{ label, onClick }`; choosing it runs `onClick` and closes the toast) and `persistent`. Success and info dismiss after 3 seconds; an error never does and has no action; persistent has no timer. There is no caution toast, as the docs say. A repeated error with the same text shows once (an id from its text). The timers pause while the pointer or keyboard focus is on the toasts and while the window is not focused (Base UI); Esc closes a focused toast; F6 jumps to the toasts. Bottom centre, 24px above the edge, 480px wide (full width less 16px on a narrow screen), newest on top, three at most.",
      "Toast differences: Base UI keeps a fourth toast mounted and marks the oldest `data-limited`, so luna-ui hides it (`display: none`) instead of removing the oldest auto-dismissing one and queueing the newest, as the docs describe. Toasts are laid out in a column, not Base UI's overlapping stack. Base UI announces an error as an assertive alert and hides the toast itself from assistive technology until it has focus; success and information are announced politely through the region (the docs ask for `role=\"status\"`). The ✕ is `aria-hidden={false}` because Base UI hides it until the stack is expanded. The slide and fade (200ms, off for reduced motion) and the elevation-level-2 shadow are luna-ui's own; Figma draws neither. The ✕ is `_Message Dismiss` (20px box, 14px glyph) in both Message and Toast, where Figma's toast draws a bare 18px icon. Figma puts a 2px gap between a toast's text and its button.",
      "Icons are Lucide outlines (Info, TriangleAlert, CircleAlert, CircleCheck); Figma uses Material icons, filled for caution and error per the docs, so expect a mismatch. The page's copy guidelines (lead with the condition, no \"Error:\" prefix, past tense for a completed toast) are the screen's job.",
    ],
    status: "built",
  },

  // Added after the first slice, on request.
  {
    slug: "card",
    name: "Card",
    figmaPage: "Cards",
    figmaNodeId: "455363-2",
    figmaSets: [
      {
        name: "L2-Card",
        props: [
          {
            name: "State",
            values: ["Default", "Hover", "Selected", "Nested", "Collapsed", "Expanded", "Loading", "Dragging"],
          },
          { name: "Variant", values: ["Card", "List card"] },
        ],
      },
    ],
    notes: [
      "Not one of the first slice's 12 components: added on request. Built from the L2-Card set only. Its internal parts (`_Card Header`, `_Card Body`, `_Card Footer`, `_Card Trailing`, `_Card Media` and others) become props and slots. Figma's docs call the Stats card a third variant of Card, but it is a separate set (`L2-Stats_Card`, 13 variants) and is left for later.",
      "One `Card` with props. Header: `title` (required; one line, truncates), `titleLink`, `description` (clamped to three lines), `media`, `leading`, `badge`, `trailing`, `tags`, `moveIcon`. Content: `children` (one or two bodies, 24px apart) and `divider`. Then `footer` (right-aligned). Figma lets a card go without a title; luna-ui requires one, as Figma's docs do.",
      "`variant` is `card` or `list-card`. A list card is a header only and always interactive, and the types forbid `children`, `footer` and `divider` on it.",
      "`interactive` makes the whole card one `role=\"button\"` (focusable; Enter and Space click it), and `selected` (interactive only) sets `aria-pressed` and draws Figma's 2px primary ring as the 1px border plus a 1px inset shadow. Figma's docs forbid other buttons or links inside an interactive card, which the component cannot enforce. A plain Card is a `div` and its title is the link (`titleLink` colors it; pass the anchor yourself).",
      "Hover (fill surface-container-high-hover) only applies to interactive cards: Figma draws Hover on the plain Card too, but its docs only give hover to interactive ones. Dragging (fill surface-container-high) is the attribute `data-dragging`, which `CardList` sets while a card is dragged (set it yourself to use another drag-and-drop library). Figma has no Focus variant, so the ring is Button's.",
      "Reordering: Figma's docs say a card with the move icon can be dragged to a new place. `CardList` owns that: cards with an `id` and `moveIcon` are draggable (native HTML5 drag and drop, no library), a 2px primary line shows where the card will land, and `onReorder(ids)` reports the new order, which you render. The keyboard moves the focused card with Alt and the up or down arrow, because Space and Enter already select an interactive card; the move is announced in a live region. Figma draws no drop indicator and no keyboard behavior, so the line, the arrow keys and the announcement are luna-ui's own. Native drag and drop does not work on touch screens. The 8px gap between the cards in a CardList is a guess; Figma gives no list spacing.",
      "The rule under the header (a 1px bottom border; the spec had to be extended to show that the other sides are 0) appears only when there is content or a footer, as in Figma, where Rule is Off for the list card and the collapsed card.",
      "Loading (`loading`): the title and bodies are replaced by skeleton bars (a 144x32 title bar and 288, 192 and 96px lines) with `aria-busy`, no footer and no rule. Figma's skeleton instances in the card override the fill with a hard-coded white gradient (#ffffff to #f8f9fb), which is almost invisible and has no dark mode. luna-ui uses the `_Skeleton` component's own definition instead: `color/surface/overlay/neutral-10` with a transparent to 10% to transparent highlight. The sweep animation (1.5s, off for reduced motion) is luna-ui's own, because Figma has no motion spec.",
      "Left for later: Nested and Collapsed/Expanded (collapsible cards; need a chevron button and behavior), the Stats card, the footer's help icon on the left (needs Tooltip), Key-Value, Status Indicator and Tag, which the examples use as bodies and slots, a scrolling body, and the width rules beyond the 480px cap (320px is only the grid's minimum column).",
    ],
    status: "built",
  },
  {
    slug: "container",
    name: "Container",
    figmaPage: "Container",
    figmaNodeId: "60814-1097",
    figmaSets: [
      {
        name: "L2-Container",
        props: [
          { name: "Type", values: ["filled", "surface"] },
          { name: "Nested", values: ["False", "True"] },
          { name: "Collapsed", values: ["False", "True"] },
        ],
      },
    ],
    notes: [
      "Not one of the first slice's 12 components: added on request, after Card. One set with eight variants. Type is `variant` (`filled` by default, or `surface`). Nested and Collapsed are not variant props: a container inside another is nested on its own (React context, any depth), and collapsed is state (`defaultCollapsed`, or `collapsed` and `onCollapsedChange`). Show Title is `title`, left out for no title. The `content` slot is `children`.",
      "Filled look: Figma's docs say filled is elevated with a drop shadow and must not get a manual border, but the file gives it a 1px `outline/variant` border and only a transparent inner shadow (no drop shadow at all). luna-ui follows the docs, as chosen: filled has no border and uses Luna's elevation level 1 tokens for its shadow (0 2px 8px in `effect/drop-shadow`, 10% black), which the file never applies to the container itself. `bordered` adds Figma's 1px border to a filled container. The surface variant has no shadow, so it keeps the border by default (`bordered={false}` removes it). The border is always 1px, transparent when off, so toggling it does not shift the content.",
      "Radius is 6px, bound to `radius/medium`, Luna's older scale that luna-ui does not generate (the `corner/*` scale has 4, 8 and 12px, but no 6px), so it is written as `rounded-[6px]`. Padding is 16px and the gap between header and content is 16px.",
      "Title: title/medium-emphasized (16/24 Semi Bold) in a top-level container and title/small-emphasized (14/20 Semi Bold) in a nested one. The title node stores other numbers than its style; luna-ui follows the style.",
      "Content gap: 24px (`spacing/large`) between children in the filled variant. Figma's surface variant has an untokenized 10px there, which looks like a leftover, so luna-ui uses 24px for both.",
      "Collapsible (`collapsible`) is built on Base UI Collapsible: a button at the top right with `aria-expanded` and `aria-controls`, expanded by default. The button is luna-ui's icon Button with a 16px radius (as Figma's toggle), named by the title (`aria-labelledby`), or \"Toggle section\" without a title. Figma's two Nested variants have the toggle removed even though they have a Collapsed state, so luna-ui lets nested containers collapse too. The chevron's direction is not in the spec: luna-ui points it down when collapsed and up when expanded, a guess. Collapsed content stays in the DOM, hidden, so what people typed is kept. Figma gives no motion, so there is none beyond the chevron turning.",
      "The container is a `div`, and a `role=\"group\"` named by its title when it has one. Figma's docs ask for collapsible only on full-width containers that are not in a row of containers; the component cannot enforce that.",
    ],
    status: "built",
  },
  {
    slug: "menu",
    name: "Menu",
    figmaPage: "Menu",
    figmaNodeId: "455007-8723",
    figmaSets: [{ name: "L2-Input-Menu", props: [] }],
    notes: [
      "Not one of the first slice's 12 components: added on request, after Select. Figma's Menu page has one public set, `L2-Input-Menu` (the panel, with an optional search field and a slot for rows), and four internal parts: `_Menu Item` (Type Single or Multiple; State Default, Hover, Selected, Disabled, Pressed), `_Menu Section Label`, `_Menu Separator` and `_Menu Empty`. Select already uses the same panel and rows, so their look is shared in `menu-parts.tsx` (internal) and a `chosen:` variant in globals.css that matches Select's `data-selected` and Menu's `data-checked`.",
      "Figma's docs say the menu \"always belongs to a trigger\" and opens from \"a dropdown button, a Dropdown field, a Search field or an icon button\". Select is the field case. This Menu is the button case: an action menu that opens from any trigger, on Base UI Menu.",
      "Compound parts, as chosen: `Menu`, `MenuTrigger`, `MenuContent`, `MenuItem`, `MenuCheckboxItem`, `MenuRadioGroup`, `MenuRadioItem`, `MenuGroup` and `MenuSeparator`. The label is the child (a string), and rows take `subtitle`, `count`, `icon` and `disabled`. A plain action is `onClick`, as in Base UI, and closes the menu. `MenuTrigger` is a secondary Button with a chevron unless `render` gives another element (an icon Button needs an `aria-label`).",
      "Figma's two row types map to two kinds of selectable row: Single, a check mark at the end and the label in label/large, is `MenuRadioItem` inside a `MenuRadioGroup`; Multiple, a 16px checkbox before the label, is `MenuCheckboxItem`. Both stay open while choosing, as Base UI does. A plain `MenuItem` has no selected state, because Figma designs none for an action. Hover is `surface/state/hover`, Pressed and Selected are `surface/state/selected`, and Disabled is `surface/container/low` with the content at 0.6 opacity, as in Select.",
      "The panel is 280px wide, as drawn in Figma, at most the available width, 4px below the trigger and aligned to its start (`side`, `align` and `sideOffset` on `MenuContent`). It has the same elevation level 2 shadow as Select's menu, which the file does not draw. Figma gives no motion, so the panel appears without any.",
      "A section is `MenuGroup label`, or `label` on a `MenuRadioGroup`; the label is label/medium in semi bold. Figma's docs ask for icons on every row or none, which the components cannot check across separate rows (Select warns in development because it sees all options at once).",
      "Not included yet: sub-menus (the chevron in `_Menu Item`; Figma gives it no behavior), the search field at the top (`L2-Search` is not built, and Autocomplete is the component for typing to filter), matched-text highlight (built for Search's results menu, not used by Menu), the empty row (an action menu with nothing in it should not open), link rows, and a destructive row (Figma has none).",
    ],
    status: "built",
  },
  {
    slug: "search",
    name: "Search",
    figmaPage: "Search",
    figmaNodeId: "460360-15102",
    figmaSets: [
      {
        name: "L2-Search",
        props: [
          { name: "Size", values: ["Default", "Small"] },
          { name: "Loading", values: ["false", "true"] },
        ],
      },
      { name: "L2-Search_Field (compact — table toolbar)", props: [] },
    ],
    notes: [
      "Not one of the first slice's 12 components: added on request, after Menu. Figma's Search page has two public sets. `L2-Search` has Size (Default 40px, Small 32px) and Loading; Clear and Placeholder are component properties. `L2-Search_Field` is the older compact 180x32 field for table toolbars. The page also has a States frame (Default, Hover, Focus, Disabled, drawn with the internal `_Field-Small`), a Sizes and loading frame, and a Behavior frame (\"Focused with results menu\"). The first version of this component was built from the sets and their docs only, because `pnpm spec` did not print those example frames; `pnpm spec` now lists them.",
      "`variant=\"compact\"` is the older `L2-Search_Field`: 32px, a 6px radius (`radius/medium`, written `rounded-[6px]`), a 6px gap and an 18px glyph. Figma's own description says to keep it a separate component and not a variant of L2-Search, because that would build the older style into the current one, and to reconcile the two as a separate decision. luna-ui adds it as a variant because that was chosen on request; it should go when the two styles are reconciled. The description also says the older field uses a different border color, but both sets are bound to `color/outline` in the file, so both use it here.",
      "`aria-label` is required: the field has no visible label, as Figma's docs say. The placeholder defaults to \"Search\". The component is `type=\"search\"` (a `searchbox`), with the browser's own clear button hidden.",
      "Behavior follows the page's docs, through `onSearch`: it fires once there are `minLength` characters (default 3) and `debounce` ms after the last keystroke (default 500; 0 searches at once, for data already in the browser), and with \"\" when the field is cleared or drops below the minimum, so the unfiltered results come back at once and a pending search is cancelled. It never fires twice in a row with the same value. `onValueChange` fires on every change. Pressing Enter does nothing special, as the docs say not to require it. The behavior is luna-ui's reading of the docs; Figma has no motion or timing in the file.",
      "The clear button (a 14px X in a 16px box, with a 24px target) shows when there is a value, except while loading, disabled or read-only, and keeps focus in the field. Figma's Loading variant also removes it. Its name is `clearLabel` (default \"Clear search\").",
      "Loading: a 16px spinner (3px track in `surface/overlay/neutral-10`, a quarter arc in `primary`) is added after the text, as in Figma. Figma also hides the magnifier while loading (its glyph is hidden in the component set and in the page's own instances, leaving a blank 16px slot), and the Dropdown page's docs say to replace the magnifier with the spinner. luna-ui keeps the magnifier visible instead, on request: a blank slot where the icon was looked like a bug. The spin (1s, off for reduced motion) is luna-ui's own. The field gets `aria-busy`; Figma has nothing for screen readers.",
      "`matchCount` is a node placed after the clear button (for example `12 results`) in a polite live region, as the docs describe an optional count there; Figma does not draw it, so its look (body/small, `on-surface/variant`) is a guess. The tooltip listing the searchable fields (\"Search by Name, Description, or Creator\") is not a prop: wrap the field in Tooltip, as the preview does.",
      "Width: the field fills its container, as the docs say for toolbars (`className` sets another width). Figma draws 280px (Default and Small) and 180px (compact) only as examples. States are `_Field-Small`'s: Hover turns the border `on-surface`; Focus is a 3px `primary` border drawn inside (the 1px border plus a 2px inset shadow, so nothing moves); Disabled changes only the border (`outline/variant`) and the text and glyph colors (`text/disabled`), with no change of fill (the first version also greyed the fill, as Input does). Read-only has no Figma state and reuses the disabled border.",
      "Results menu (Figma's Behavior frame, `_Field-Small` focused with an `L2-Input-Menu` under it): optional, through `results` (`value`, `label`, `subtitle`, `count`, `icon`, `disabled`), built on Base UI Autocomplete with its own filtering off, because whoever supplies the results filters them (usually on the server, from `onSearch`). Without `results` Search is a plain `searchbox`; with them it is a `combobox` and the arrow keys move through the results while focus stays in the field. The menu opens under the field at its width, 4px away, while the field has focus and at least `minLength` characters, and again on a click in a field that already has text; Esc closes it; `results: []` shows \"No results found\" (`emptyText`). It uses the same panel and rows as Menu and Select (shared `menu-parts.tsx`), and the first match of the typed text, anywhere in the label and ignoring case, is shown in semi bold (Figma's Highlight property; its examples bold a prefix). Choosing a result, as chosen, fills the field with its label, closes the menu and calls `onResultSelect`; it does not call `onSearch`. The clear button is a plain button, not Base UI's clear part, which is never reachable by keyboard; Base UI hides it from assistive technology while the menu is open. Figma's docs also say not to embed Search inside a dropdown or autocomplete menu, which is a different case (a field in the menu).",
      "Not included: the search field at the top of `L2-Input-Menu` (Autocomplete's job), and a search that only runs on Enter or a button, which the docs forbid.",
    ],
    status: "built",
  },
  {
    slug: "paginator",
    name: "Paginator",
    figmaPage: "Paginator",
    figmaNodeId: "455153-2",
    figmaSets: [
      {
        name: "L2-Paginator",
        props: [
          { name: "Form", values: ["Default", "Basic"] },
          { name: "Page", values: ["First", "Mid", "Last", "Single"] },
        ],
      },
    ],
    notes: [
      "Not one of the first slice's 12 components: added on request, after Search. Figma's Paginator page has one public set, `L2-Paginator` (Form Default or Basic, Page First, Mid, Last or Single), and two internal parts: `_Paginator Nav` (Direction Previous, Next, First or Last; State Default or Disabled) and `_Paginator Page Size`. It is the table footer; the Pick list uses the same Default form.",
      "The component owns the page maths, as chosen: `total`, `page` (from 1; or `defaultPage`), `pageSize` (or `defaultPageSize`, 250), `onPageChange` and `onPageSizeChange`. It writes the range (`1–250 of 630`), turns off first and previous on page 1 and next and last on the last page, and shows a page past the end as the last one when the total shrinks. Figma's Page property (First, Mid, Last, Single) is therefore not a prop: it follows from the numbers, and every combination is in the tests and the preview. Choosing a size goes back to page 1, as the docs ask, through `onPageChange(1)` (not called when already on page 1). The docs also ask to go back to page 1 when a filter or search changes; that is the screen's job, because the Paginator does not see them.",
      '`variant="default"` or `"basic"` is Figma\'s Form. Basic has no page-size chip and puts the pager at the end; Figma\'s docs call it the same component with two slots empty, not a second component. Its page size is fixed by the host (the docs say 150 in a panel, modal, flyout, card or widget; 250 when the paginator owns the page), so Basic needs `pageSize` or its default.',
      "The Items per page chip is Base UI Select with Figma's look: 28px high, a 1px `outline/variant` border, `corner/extra-small`, 8px side padding, the value and a 16px arrow in `on-surface`. The menu is Select's panel and rows (shared `menu-parts.tsx`) and opens upward, because the bar sits at the bottom of a screen, flipping if there is no room. Options default to 50, 100, 250 and 500 (the docs); a Pick list passes `pageSizeOptions` of 50, 100, 150 and 250. The chip is named by its visible \"Items per page:\" text. In development a `pageSize` that is not among the options logs an error. Figma gives the chip no Hover or Open state; luna-ui uses `surface/state/hover` for both, and Button's focus ring.",
      "The four navigation buttons are 24px round buttons with a 16px glyph (Lucide's chevrons, and the chevron with a bar for first and last; Figma uses Material's keyboard_arrow and first_page). Enabled is `on-surface`; Disabled is a real `disabled` attribute, as the docs ask, with `on-surface/variant` at 45% opacity (the opacity is set on the node in Figma, over a variant-colored glyph). Figma designs only those two states; Hover (`surface/state/hover`) and Pressed (`surface/state/selected`) are luna-ui's own, and Focus is Button's ring. Each has an `aria-label`, in `labels`.",
      "Focus: a native disabled button cannot keep focus, so pressing Next on the second to last page would drop keyboard focus to the page. When the pressed button turns off at the end of the range, focus moves to the button for the opposite direction (Next to Previous, Previous to Next, and the same for Last and First). Figma and its docs say nothing about this.",
      "Text: Figma's text styles say body/medium (14/20), while the docs say body/small; the style and the tokens win. Text is `on-surface/variant`, as drawn. The range is a polite live region so a page change is announced; Figma does not say so for the range (it does for the selection count, below). The strings are in one `labels` prop (`navigation`, `itemsPerPage`, `first`, `previous`, `next`, `last`, and `range(from, to, total)`), all optional with English defaults, as chosen. The bar is `<nav>`, 48px high, as wide as its container (Figma draws 820px), `surface/chrome` with a 1px `outline/variant` top border and 16px side padding. Numbers are not formatted with separators.",
      "Not included: Figma's `Results`, `Selection` and `Selection count` component properties on `L2-Paginator`. The set's description says the selection count is aria-live and hidden at zero, while the docs say not to add a results or selection count to the bar because the table toolbar already shows them, and neither is drawn in any variant. No first/last jump beyond the four buttons and no numbered pages, as the docs say.",
    ],
    status: "built",
  },
  {
    slug: "chip",
    name: "Chip",
    figmaPage: "Chips",
    figmaNodeId: "449400-712",
    figmaSets: [
      {
        name: "L2-Filter_Chip",
        props: [
          { name: "Dismissible", values: ["On", "Off"] },
          { name: "Size", values: ["Default", "Small"] },
          { name: "State", values: ["selected", "default", "hover", "disabled", "error", "error-focus", "focus"] },
        ],
      },
      {
        name: "L2-Chip_Category",
        props: [
          { name: "Category", values: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"] },
          { name: "Dismissible", values: ["On", "Off"] },
          { name: "Size", values: ["Default", "Small"] },
          { name: "State", values: ["default", "selected"] },
        ],
      },
      {
        name: "L2-Chip_Status",
        props: [
          { name: "Type", values: ["Info", "Warning", "Error", "Success", "Neutral"] },
          { name: "Dismissible", values: ["On", "Off"] },
          { name: "State", values: ["default", "selected"] },
        ],
      },
      {
        name: "L2-Chip_Severity",
        props: [
          { name: "Level", values: ["Critical", "High", "Medium", "Low", "Info"] },
          { name: "Dismissible", values: ["On", "Off"] },
          { name: "State", values: ["default", "selected"] },
        ],
      },
      {
        name: "L2-Chip_Score",
        props: [
          { name: "Band", values: ["Critical", "High", "Medium", "Low", "Minimal"] },
          { name: "State", values: ["default", "selected"] },
        ],
      },
    ],
    notes: [
      "Not one of the first slice's 12 components: added on request, after Paginator. Figma's Chips page has five public sets (`L2-Filter_Chip`, `L2-Chip_Category`, `L2-Chip_Status`, `L2-Chip_Severity`, `L2-Chip_Score`) and three internal ones: `_Chip Base` (the shared anatomy), `_Chip Dot` and `_Chip Severity Shape`. They are one `Chip` with `variant` `filter` (the default), `category`, `status`, `severity` or `score`, as chosen. Score has its own anatomy, so it takes its own props. The Tag (a label that describes a record) is a separate Figma page and is not a Chip: the docs say so.",
      'Each variant picks its look with one `tone` prop, typed per variant: category `1` to `12` (Figma\'s Category), status `info`, `warning`, `error`, `success` or `neutral` (Type), severity `critical`, `high`, `medium`, `low` or `info` (Level), score `critical`, `high`, `medium`, `low` or `minimal` (Band). The filter chip has no tone. The label is `children`; `count` shows ` (2)` after it (the base\'s Count property), as one run of text so the accessible name reads "Priority (2)".',
      "Interactivity is by props, as the docs ask (\"chosen for each chip, not set by its type\"). A chip with none of `selected`, `defaultSelected`, `onSelectedChange` or `onDismiss` is a plain `<span>`: no hover, pressed or focus state, not in the tab order, no pointer cursor, and never shown selected. Any of the three selected props makes the body a button with `role=\"checkbox\"` and `aria-checked` (the docs: checkbox for a toggle), controlled or not. `onDismiss` adds the ✕ as its own button beside the body (not inside it), and `dismissLabel` is required with it, because the docs ask for a name such as \"Remove filter: Priority\". Any variant can be dismissible or a toggle, as the docs say.",
      "Look, from `_Chip Base`: a bordered box with `corner/extra-small`, fill `surface/container/lowest`, 1px `outline/variant` border, `on-surface` text. Default size is 32px high with 12px left padding, 8px between parts and 8px right padding beside the ✕ (12px without it), label/large; the ✕ is a 14px glyph in an 18px box. Small is 20px high (Filter and Category only, as in Figma) with 8px left padding, 4px between parts, 6px right padding, label/small and a 16px box. The Category dot is 6px in `category/N/on-container`; the Status dot is 6px in `feedback/*-dot`; the Severity shape is a 12px regular polygon in a 16px box in `alerts-severity/*`: 6, 5, 4 and 3 corners for Critical, High, Medium and Low (read from the file's polygon node, which the spec does not print), and a circle for Info. The shapes are stretched to fill the box, as Figma does for a regular polygon (an assumption). Figma's docs say the category chips use `category-N-container` and `-stroke`, but the file draws a neutral chip with only the dot coloured, so the file wins.",
      "States: Selected is a 2px `on-surface` border drawn inside on the default size (the 1px border plus a 1px inset shadow, so the label does not move) and 1px on small. Error (Filter only, as in Figma) is a 1px `error` border and an `error` focus ring. Disabled is 60% opacity (Figma draws it only on a non-dismissible filter chip; luna-ui allows it on any interactive chip and turns off the ✕ too). Hover is the 5% neutral overlay (`surface/overlay/neutral-5`), as Figma draws it on a dismissible chip, and luna-ui uses it on every interactive chip. Pressed (a 10% overlay), the ✕'s own round hover, and the 24px hit area around the ✕ are luna-ui's own. Focus is Figma's ring (2px `primary`, 2px outside, 8px radius), drawn around the whole chip whichever button has focus.",
      "Score: a 24px pill, 42px minimum width, 8px side padding, 1px `severity/*/stroke` border, `severity/*/container` fill and `severity/*/accent` text in label/medium semi bold (the node stores a stale line height; the style wins). Minimal uses the `info` severity tokens. The docs say it is non-interactive unless clicking it does something, so it takes the toggle props but not the dismiss. Hover, pressed and focus on a toggling score chip are luna-ui's own; Figma designs only Default and Selected.",
      "Left for later: Figma's `Leading` and `Leading item` properties on the filter chip (a dot before a filter; the Category chip is the coloured one), and a free leading slot. Clear all and Copy all are the container's job, as the docs say. Sorting a group's chips alphabetically is the screen's job.",
    ],
    status: "built",
  },
  {
    slug: "table",
    name: "Table",
    figmaPage: "Tables",
    figmaNodeId: "443634-71",
    figmaSets: [
      {
        name: "L2-Table",
        props: [
          { name: "Type", values: ["Row", "Column", "Empty"] },
          { name: "Style", values: ["None", "Default", "Simple"] },
          { name: "Height", values: ["compact", "default", "comfortable"] },
        ],
      },
      { name: "L2-Table_Group", props: [] },
      { name: "L2-Table_Full-Composition", props: [] },
    ],
    notes: [
      "Not one of the first slice's 12 components: added on request, after Chip. Figma's Tables page has three public sets: `L2-Table` (Type Row, Column or Empty; Style None, Default or Simple; Height compact, default or comfortable), `L2-Table_Group` and `L2-Table_Full-Composition`, plus about 20 internal parts (`_Table Cell`, `_Cell Content` with 16 types, `_Table Header-Cell`, `_Table Body-Row`, `_Table Toolbar`, `_Filter Row`, `_Filter Group`, `_Column Menu`, `_Expand Toggle`, `_Table Empty-Message`, `_Select Banner Row` and others). Built as one `Table` from `L2-Table`: Figma's Type is how the example frames are cut (Row, Column, Empty), so it is not a prop; Style `Default` is `variant=\"interactive\"` and `Simple` is `variant=\"simple\"`. `L2-Table_Group` and `L2-Table_Full-Composition` (which needs the Stats card, not built) are left for later.",
      "`<Table label variant title description columns rows getRowId getRowName density maxHeight loading filtered emptyAction sort onSortChange selectedIds onSelectedIdsChange totalRows allResultsSelected getSubRows renderExpanded canExpand expandedIds onReorder columnState onColumnStateChange columnMenu columnSettings toolbar filterPanel pagination labels>`. It is data-driven (`columns` plus `rows`), as chosen, on a native `<table>` with `table-layout: fixed`, not a grid role, so headers, rows and cells keep their table semantics. It draws; it does not sort, filter or page: the screen (or the server) does, and the table reports `onSortChange`, `onPageChange` and so on. Selection, expansion, sort and column state each work controlled or uncontrolled. Interactivity is by props, as in Chip: a table with none of `selectedIds`, `defaultSelectedIds` or `onSelectedIdsChange` has no check box column. A simple table ignores selection, the filter panel, header menus, resizing and column settings, as the docs describe Simple (read-only or lightly interactive, no bulk actions or filter panel).",
      "Density follows the tokens, not the docs: `density/compact` 28px, `density/default` 32px and `density/comfortable` 40px, while the docs say 'compact rows (32 px) ... default (40 px)'. The docs also ask for density to be user-chosen at run time and remembered: that is the screen's job (the prop is `density`). Row and header text use body/medium and label/large semi bold. Rows alternate `surface/container/lowest` and `surface/container/low`, as the Column variants do, so the stripe shows in dark mode only: the two tokens are the same grey in light mode. Hover is `surface/state/hover` and Selected is `surface/state/selected`, as `_Cell Base` has them; Pressed is not designed and not built.",
      "Cell types, from `_Cell Content`: built in are `text` (default; reads `row[id]` or `value`), `link` (an `href`, or `onNavigate` for a button), `status`, `priority`, `risk-score` (the Chip's score pill), `tags` (up to `maxTags`, 2 by default, then a `+N` count that names the rest) and `actions` (up to four 24px icon buttons, then a three-dot Menu for the rest; 8px gaps; the cell is as wide as the most buttons any row has, 168px for five, and a row with fewer keeps its buttons in the same place). `custom` takes a `cell` render function, which is how Dropdown (Select), Input, Inline Message (ValidationMessage), Platform and Image cells are made; they are left for later as built-in types. The select check box and the drag handle are their own columns, not types. Skeleton is `loading`. Not built: the `Error icon` on a text cell (the example frame 'Cells with Error icon on'). A cell with no value is left empty and zero shows, as the docs ask.",
      "Status and Priority are drawn as Figma's `L2-Status_Indicator` (a 6px dot) and `L2-Severity_Indicator` (the polygon that carries the level) with the label, with no border. Neither indicator is a luna-ui component yet, so `table-cells.tsx` uses Chip's `Dot` and `SeverityShape` and its tone colours (exported from `chip.tsx` for this, not from luna-ui). Tags are Figma's `L2-Tag`, which is not built either: a 20px outlined label made in `table-cells.tsx`. Replace these with the real components when they exist.",
      "Header (`_Table Header-Cell`): `surface/chrome` fill, 1px `outline/variant` borders above and below, label/large semi bold. A sortable header is a button inside the cell, and a click anywhere on the cell sorts: ascending, descending, then none (`aria-sort` says which). The sorted arrow is 16px in `primary`. `info` adds the 16px info icon before the sort arrow with the definition in a Tooltip. The header's menu (burger) shows on hover or focus, by default on an interactive table with four columns or more (`columnMenu`), as the docs ask. The header cell's name is its text, not the buttons inside it. The header stays in view while the rows scroll inside `maxHeight` (`position: sticky`); with no `maxHeight` the page scrolls it away, as the scroller is the table's own.",
      "Selection: the header check box selects the current page, with the indeterminate dash for part of it. `totalRows` more than the page turns on the three-step pattern from the docs: 'All N results on this page are selected. Select all M results', then 'All M results are selected. Clear selection' (Figma's `_Select Banner Row`, 32px, under the header). Any change to a row ends a choice made over all pages. The count 'N selected' sits at the bottom left of the footer and hides at zero, as the docs ask; the docs' 'results label' is the toolbar's `results`. Figma's `Results`, `Selection` and `Selection count` properties on the Paginator stay left out (see Paginator).",
      "Hierarchy and detail (`_Table Body-Row` Hierarchy, Level 0 to 2, `Show Expanded Row`, `_Expand Toggle`): `getSubRows` makes a tree, with 16px of indent a level on the first column, any depth. `renderExpanded` shows a detail under a row, inset 16px from the row's edges (a small simple Table, as the docs say); `canExpand` picks which rows have one. Both share `expandedIds` and a chevron column. The toggle is a button with `aria-expanded` and `aria-controls`, named 'Expand row: Case 4821'. Not built: the detail's own paginator is just the nested Table's `pagination`; the tree and flat view toggle the docs describe, and 'count the records, not the parents', are the screen's job.",
      "Drag to reorder: `onReorder(ids)` adds a handle to each top-level row; drag it, or press Alt with the up or down arrow on it. The logic is the one CardList has, in the internal `use-reorder.ts` (native drag and drop, no touch). The row being dragged is lifted with Figma's shadow on the selected surface, and a 2px primary line shows the drop place. Not built: dragging rows into or out of a tree.",
      "Toolbar (`_Table Toolbar`, 52px, `surface/chrome`) is the `toolbar` prop with known parts, not a free slot: `results`, `updated` with `onRefresh`, `groupToggle` (a Switch), `search` (the compact Search, 180px, as Figma's toolbar uses `L2-Search_Field`), `filters` (inline filters for a simple table, up to four), `actions` (the Actions menu and Add new buttons), `onExport`, and the filter summary row (`activeFilters` as dismissible filter Chips, `onRemoveFilter`, `onResetFilters`). The column settings button is `columnSettings`, and the button that shows the filter panel appears when there is a `filterPanel`. The docs' rules (disable Actions and Add while loading, hide Actions with no results, 'Export All Filtered Results') are the screen's to follow, as it owns those buttons.",
      "Filter panel (`_Filter_Panel`, 260px, left of the table): `filterPanel={{ groups, onApply, onReset }}` with open state `open`, `defaultOpen` and `onOpenChange`. Each group (`_Filter Group`) is a 44px header that opens and closes (`aria-expanded`), an optional Reset link and an 8px dot when `active`; its body is the screen's controls. `TableFilterOptions` is the one built-in: Figma's `_Filter Row` `Icon + Count` (a check box, a label and `(00)`). The other `_Filter Row` controls (Switch, Indicator, Text Search, Multi-select, Select Search, Date) are made from existing components inside a group. The docs cap the panel at 10 groups; the table does not enforce it.",
      "Columns: `columnState` is `{ order, hidden, pinned, widths }`, controlled or uncontrolled, for the screen to remember per table and per person, as the docs ask. The header menu (`_Column Menu` Options, 220px) has Pin column, Autosize this column, Autosize all columns and Reset columns. Pin is left only, a sticky column, because Figma's Pin column has a sub-menu arrow and sub-menus are left for later in Menu. Autosize measures the widest cell. Each header has a drag handle at its right edge to resize it: Figma shows only a 1x16 divider there, so the handle, its 56px least width, and the arrow-key resize (an `aria-valuenow` separator) are luna-ui's own. Column settings (`_Column Menu` Columns, 220px, a Popover) lists every column with a check box and a drag handle, searchable; Alt with the arrow keys moves one. The Actions column is last, has no handle and cannot be moved, as the docs say. Not built: the 'All columns' count, and persisting any of it.",
      "Empty and loading: with no rows the table shows a 240px-high empty state with 'No results found', as the docs say (the frame's own text is 'No results'), then 'Try adjusting your filters to find what you're looking for' when `filtered`, and `emptyAction` for the button. The footer paginator is hidden when there is no data and kept when a filter caused it. `loading` replaces the rows with skeleton rows, as many as the last result had up to 15 and 10 on the first load, as the docs say; the header, toolbar and footer stay and the table is `aria-busy`. The skeleton is Card's token-bound one (`Skeleton`, exported from `card.tsx` for this), not the card's gradient.",
      "Footer: `pagination` takes Paginator's props. The 48px bar is Paginator itself, with its top border and, when rows are selected, the count beside it. Every string is in one `labels` prop.",
      "Not built, on purpose: `L2-Table_Group` and `L2-Table_Full-Composition`; the Stats card; row Pressed; keyboard grid navigation between cells (the table is a plain `<table>`, tab goes to each button); virtualization for more than 250 rows (the docs say to paginate past that); the 10,000-results notification; pin to the right; the Platform, Image, Dropdown, Input and Inline Message cell types as built-ins; the cell error icon. Checked only in headless Chrome so far: nothing here has been compared with Figma by hand.",
    ],
    status: "built",
  },
]

export function figmaPageUrl(component: ShowcaseComponent): string {
  return `${FIGMA_FILE_URL}?node-id=${component.figmaNodeId}`
}

export function getComponent(slug: string): ShowcaseComponent | undefined {
  return components.find((c) => c.slug === slug)
}
