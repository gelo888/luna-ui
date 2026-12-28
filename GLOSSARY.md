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

**Public component**:
A Figma component set prefixed `L2-` that luna-ui implements. Sets prefixed `_` are internal sub-components; sets prefixed `.` or `._` are hidden or legacy and are not implemented.
_Avoid_: exported component

## Project

**Showcase**:
The Next.js app in this repo that renders every luna-ui component with its variants, using the real component source.
_Avoid_: docs site, playground, storybook

**luna-ui**:
The React/Next.js component implementation of Luna, kept in this repo.
_Avoid_: Luna (when meaning the code), the library
