# Luna

Luna is a design system, and luna-ui is its coded implementation. This glossary fixes the vocabulary shared between the design source (Figma) and the code.

## Language

**Luna**:
The design system, also called Luna Fusion. The Figma file "🌘 Luna Fusion" is its source, currently at version 2.0.
_Avoid_: Luna Fusion as a separate thing, Fusion

## Tokens

**Primitive**:
A raw design value in Luna, such as a color ramp step, font, spacing or radius value. Primitives are never used directly by components.
_Avoid_: base token, core token

**Semantic token**:
A token named by role (for example a surface or text color) that resolves to a Primitive and differs per Mode. Components consume only Semantic tokens.
_Avoid_: alias token, theme token

**Mode**:
One of the two value sets a Semantic token can take, `light` or `dark`.
_Avoid_: theme, skin

## Components

**Variant**:
A named visual or behavioral flavor of a component family, such as Primary or Destructive for Button. Figma calls this "Type".
_Avoid_: Type, kind, style

**Component family**:
A single luna-ui component that covers what Figma splits into several component sets, such as Button for Button_Primary, Button_Secondary and Button_Tertiary.
_Avoid_: component set (Figma term)

**Overlay state**:
How Primary and Secondary buttons show Hover and Pressed in Figma: a translucent fill layered over the base fill, not a different base color.
_Avoid_: hover color, state color

**Floating label**:
Luna's input label. It sits inside the field, then floats onto the top border when the field is focused or filled.
_Avoid_: placeholder, inline label

**Public component**:
A Figma component set prefixed `L2-` that luna-ui implements. Sets prefixed `_` are internal sub-components; sets prefixed `.` or `._` are hidden or legacy and are not implemented.
_Avoid_: exported component

## Project

**Showcase**:
The Next.js app in this repo that renders every luna-ui component with its variants, using the real component source.
_Avoid_: docs site, playground, storybook

**First slice**:
The first release scope: the tokens plus these 12 components: Button, Badge, Checkbox, Radio, Switch, Input, Select, Tabs, Tooltip, Popover, Modal and Message.
_Avoid_: v1 list, MVP

**Figma spec**:
The compact summary of one Figma page that `pnpm spec` writes to `.figma-specs/`: variants, differences, and the light and dark value of each token used.
_Avoid_: design spec, export

**luna-ui**:
The React/Next.js component implementation of Luna, kept in this repo.
_Avoid_: Luna (when meaning the code), the library
