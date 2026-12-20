---
name: DynoCore
description: Точная настройка мощности. Без лишнего риска.
colors:
  ink: "#080B10"
  graphite: "#111827"
  steel: "#1E3A5F"
  blue: "#2F80ED"
  blue-hover: "#4592F5"
  gold: "#C8A96A"
  text: "#E5E7EB"
  muted: "#9CA3AF"
  success: "#22C55E"
  cell: "#0B0F16"
typography:
  display:
    fontFamily: "Plex Sans, Plex Sans Fallback, system-ui, sans-serif"
    fontSize: "clamp(2.35rem, 6.4vw, 4.75rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Plex Sans, Plex Sans Fallback, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 3.6vw, 2.75rem)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Plex Sans, Plex Sans Fallback, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Plex Sans, Plex Sans Fallback, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.7
  label-mono:
    fontFamily: "Plex Mono, Plex Mono Fallback, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
    letterSpacing: "0.04em"
rounded:
  sm: "2px"
  md: "4px"
spacing:
  container-gutter: "2rem"
  section-y: "clamp(3rem, 7vw, 5.5rem)"
components:
  button-primary:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0.6rem 1.25rem"
    height: "2.75rem"
  button-primary-hover:
    backgroundColor: "{colors.blue-hover}"
  button-ghost:
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "0.6rem 1.25rem"
    height: "2.75rem"
  panel:
    backgroundColor: "{colors.graphite}"
    rounded: "{rounded.md}"
  tag:
    textColor: "{colors.muted}"
    rounded: "{rounded.sm}"
    typography: "{typography.label-mono}"
    padding: "0.3rem 0.6rem"
---

# Design System: DynoCore

## Overview
**Creative North Star: "The Calibration Lab"**

A dark, instrument-grade workspace where every surface reads like measured data: hairline borders, a faint blueprint grid, registration ticks on panels, and monospaced figures. Confidence comes from precision and restraint, not from noise. The tone matches PRODUCT.md: professional, technological, understandable to non-experts.

Rejected: garage kitsch (flames, checkered flags) and neon/RGB tuner aesthetics.

**Key Characteristics:**
- Near-black ink canvas with a 64px blueprint grid fading out downward.
- One blue accent for action; gold only for technical labels and hover accents.
- Flat, hairline-defined surfaces; glow is a rare accent.
- Plex Sans for reading, Plex Mono for technical figures.
- CSS/SVG motion only; respects `prefers-reduced-motion`.

## Colors
Deep ink and graphite neutrals, one engineering blue, one restrained gold.

### Primary
- **Calibration Blue** (#2F80ED): primary buttons, links, focus rings, active nav underline, tick marks.

### Secondary
- **Dyno Gold** (#C8A96A): eyebrow labels, ghost-button hover border.

### Tertiary
- **Verified Green** (#22C55E): success/OK ticks only.

### Neutral
- **Ink** (#080B10): page background.
- **Graphite** (#111827): panels and tinted sections (at 45-60% opacity).
- **Steel** (#1E3A5F): deep blue supporting fills.
- **Cell Black** (#0B0F16): hairline-grid cells.
- **Signal White** (#E5E7EB): body text; **Muted Slate** (#9CA3AF): secondary text and leads.

### Named Rules
**The One Action Rule.** Blue means "act or navigate"; never use it as decoration.
**The Gold Whisper Rule.** Gold appears only in small mono labels and hover accents, never as a fill.

## Typography
**Sans:** IBM Plex Sans variable (Latin + Cyrillic), with metric-adjusted fallback. **Mono:** IBM Plex Mono 400/500.

### Hierarchy
- **Display** (600, clamp 2.35-4.75rem, 1.02, -0.035em): home hero H1 (the slogan), no per-page size override.
- **Headline** (600, clamp 1.75-2.75rem, 1.1, -0.025em): section titles.
- **Title** (600, 1.125rem, 1.3): card titles.
- **Body** (400, 1rem-1.125rem, 1.7; prose 1.0625rem/1.8): readable text, balanced/pretty wrapping.
- **Label** (Mono 500, 0.8125rem, 0.04em): eyebrows with a leading 1.5rem rule; tags, axis labels.

## Layout
Container is min(1200px, 100% - 2rem), widening gutters to 4rem from 768px. Sections use `clamp(3rem, 7vw, 5.5rem)` vertical padding separated by 1px hairlines, optionally tinted. Section heads become a two-column grid (1.1fr/0.9fr) at 1024px. Hairline-divided `cells` grids share borders.

## Elevation & Depth
Flat. Depth is defined by 1px borders (`rgba(229,231,235,.1)` / `.2` strong) and tonal layering, not shadows.

**Shadow Vocabulary:** `glow` `0 0 40px rgba(47,128,237,.18)` and `gold` `0 0 32px rgba(200,169,106,.16)`, rarely used accents. The sticky header uses 80% ink with a 12px backdrop blur.

### Named Rules
**The Hairline Rule.** Separate with a 1px line, not a shadow.

## Shapes
Tight, engineered corners: 4px for panels, buttons and cells; 2px for tags. Panels may carry 9px blue corner ticks (top-left, bottom-right) like drawing registration marks. Square list ticks (0.5rem) replace round bullets.

## Components
### Buttons
Precise and tactile. Min-height 2.75rem (sm: 2.25rem), 4px radius, 600 weight. **Primary:** blue fill with ink text, hover #4592F5. **Ghost:** 20% line border, hover gold border and faint white wash. Active: scale 0.97. Hover only on fine pointers.

### Panels and Cells
Graphite at 60% with hairline border; link panels brighten border to blue (50%) on hover. Cells share hairline borders on #0B0F16 and shift to #0F1624 on hover or press (`:active`) with the arrow nudging 3px.

### Navigation
Sticky blurred header; muted links turn white on hover/current, with a 1px blue underline scaling in from the left.

### Steps and mobile bar
Process steps are a connected sequence: 2.75rem mono numerals joined by a hairline (.steps). Below 768px a fixed bottom bar offers call (tel) and write (#lead-form); the body gets bottom padding to match. Icon buttons are 2.75rem (44px).

### FAQ
Native `details` rows with hairline separators and a rotating chevron.

### Signature: Dyno chart
Borderless decorative Three.js calibration map island on the right of the hero (`aria-hidden`), no numeric claims, static frame under reduced motion, SVG fallback without WebGL.

## Do's and Don'ts
### Do:
- **Do** use Ink #080B10 as canvas and hairlines `rgba(229,231,235,.1)` to separate.
- **Do** reserve Calibration Blue for actions and focus (2px outline, 3px offset).
- **Do** set technical figures in Plex Mono with tabular numbers.
- **Do** keep motion to CSS/SVG with the `--ease-out` curve and honor reduced motion.

### Don't:
- **Don't** use flames, checkered flags, neon or RGB-tuner styling.
- **Don't** add shadows for elevation; use borders and tone.
- **Don't** use gold as a fill or for body text.
- **Don't** show fabricated charts, gains or ratings; hero visuals stay abstract.
