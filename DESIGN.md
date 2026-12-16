---
name: Patchnote
description: Release notes as shipping labels. Kraft board, thermal print, one stamp.
colors:
  kraft: "#c9a77c"
  kraft-ink: "#3b2f1f"
  stock: "#f4efe4"
  stock-dim: "#e9e1d0"
  thermal: "#141414"
  muted: "#4a463f"
  signal: "#c2361a"
typography:
  stencil:
    fontFamily: "Big Shoulders Stencil, Hanken Grotesk, sans-serif"
    fontSize: "clamp(3.25rem, 8vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.86
  body:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "1.05rem–1.3rem"
    fontWeight: 500
    lineHeight: 1.65
  data:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "0.65rem–1rem"
    fontWeight: 400
    letterSpacing: "0.12em"
rounded:
  none: "0"
components:
  button-primary:
    backgroundColor: "{colors.thermal}"
    textColor: "{colors.stock}"
    rounded: "{rounded.none}"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.stock}"
    textColor: "{colors.thermal}"
  button-ship:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.stock}"
    rounded: "{rounded.none}"
    height: "44px"
  field:
    backgroundColor: "{colors.stock}"
    textColor: "{colors.thermal}"
    rounded: "{rounded.none}"
---

# Design System: Patchnote

## Overview

Every release is a parcel that shipped. The share image is its label, the
public changelog is the manifest, and the version is the tracking number.
Public surfaces sit on kraft board; the workspace sits on label stock. No
midtones, no shadows, no rounded corners: every state resolves hard, as an
inversion, a stamp or a rule.

## Colors

Strategy: **Committed**. Kraft owns the public ground, and stock owns the
working surface. Thermal black does all the drawing.

### Named Rules
- **One stamp colour.** `signal` appears only on the SHIPPED stamp, the
  "Ship it" button and error text. Never as decoration.
- **Kraft takes ink.** On kraft, text is `thermal` (8.2:1) or `kraft-ink`
  (5.8:1) only. `muted` (4.1:1) is never used on kraft.
- **Stock carries everything else:** thermal 16:1, muted 8.2:1, signal 4.8:1.

## Typography

- **Stencil** (Big Shoulders Stencil 800): headings and the label's version
  numeral, always uppercase.
- **Hanken Grotesk:** prose and controls.
- **Martian Mono:** data only, meaning versions, dates, tracking numbers and
  cell captions. Never for prose.

## Layout

Pages fill the viewport: the `frame` utility (globals.css) sets gutters of `clamp(1.25rem, 4.5vw, 7rem)` and caps content only at 160rem. From `xl`, the changelog sets each label beside its notes. Public
pages alternate kraft → stock band → kraft → thermal close. The workspace
uses two columns from `lg` (composer beside manifest) and stacks on phones.

## Elevation & Depth

None. Hierarchy comes from 4px thermal rules and filled-versus-outlined
blocks.

## Shapes

Square everywhere. Rules: 4px for the label and section frames, 3px for
controls.

## Components

### Shipping label (signature)
`components/label.tsx` is the HTML twin of `/api/card/[noteId]`. It sizes by
container query, so one component serves the hero, the changelog and the
editor. Its ruled cells (header, version and stamp, ship date, contents,
barcode) are divided by 4px thermal rules. The design detector flags these
as "side-tab" borders. They aren't: they're cell rules in the same ink as
every other rule, native to the label form. Keep them.

- **SHIPPED stamp:** signal, 5px border, rotated −8°. **The Stamp**, the world's
  one motion, presses it in over 220ms with no bounce, only right after
  shipping.
- **DRAFT stamp:** muted, dashed 3px border, never animated.
- **Barcode:** decorative, derived from version + slug, `aria-hidden`.

### Buttons
Thermal block, inverting to stock on hover. "Ship it" is the one signal
button. Minimum height 44px.

### Fields
Stock fill, 3px thermal border. Invalid fields take a signal border plus
signal error text, linked by `aria-describedby`.

## Do's and Don'ts

### Do:
- Put real release data in every label cell.
- Keep `signal` scarce: one stamp per label.

### Don't:
- Use shadows, gradients, rounded corners or grey midtones.
- Use mono for prose.
- Fake data in public surfaces. The home page label is Patchnote's own real latest release.
