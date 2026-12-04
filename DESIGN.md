---
name: she-builds-design-system
description: Editorial + Retro-Interactive Design System for SHE BUILDS by GREVIX (Cohort 01 — January 1, 2027)
---

# DESIGN.md — SHE BUILDS by GREVIX

## 1. Visual Theme & Atmosphere

**SHE BUILDS** is a three-month open innovation program for girls to turn ideas into real projects, built by **GREVIX**. Its visual language fuses **luxury editorial print typography** (`Bodoni Moda` + `#FAF4F1` warm ivory canvas + `#C31311` crimson accent) with **playful interactive worlds** across its subpages (tactile Windows 95 chrome on `Program`, a real-time `480x270` procedural pixel-art cosmos on `In the Making`, a `#E4045E` hot-magenta editorial manifesto with 60fps ASCII art on `About`, and an Anthropic-grade warm-ivory legal specification on `Terms`).

- **Aesthetic North Star**: Calm editorial precision meets living interactive craft.
- **Tactile Restraint**: Never clutter the viewport with heavy drop shadows, generic glassmorphic cards, or neon SaaS gradients. Use `1px` hairline structural rules (`rgba(24, 24, 24, 0.10)` or `rgba(201, 24, 24, 0.22)`), quiet oat-tinted secondary surfaces (`#F4ECE6`), and one unmistakable crimson focal accent (`#C31311`).
- **Period-Accurate Worlds**: Where a page enters a specialized visual world (`Program` Win95 desktop or `In the Making` pixel cosmos), preserve strict medium fidelity (crisp Win95 bevels with `0px` radius and `#C0C0C0` chrome; `image-rendering: pixelated` with zero smooth vectors) while keeping the shared top navigation bar unified.

---

## 2. Color Palette & Roles

| Token | Hex / Value | Role | Usage |
| :--- | :--- | :--- | :--- |
| `--color-canvas-bg` | `#FAF4F1` | Primary Canvas | Home, Terms, light editorial surfaces |
| `--bg-ivory` | `#FAF3EF` | Program Canvas | Program page backdrop & timeline cards |
| `--bg-oat` | `#F4ECE6` | Secondary Surface | Metadata blocks, callouts, hover surfaces |
| `--bg-surface-elevated` | `#FFF9F5` | Elevated Card | Active/hover timeline & editorial cards |
| `--color-crimson` | `#C31311` | Primary Accent & CTA | Home display type, primary `Apply ↗` pill, active indicators |
| `--red-primary` | `#C91818` | Program Accent | Program display type, hairline accents, numbers |
| `--red-border` | `#EA5D57` | Hairline Accent Border | Timeline card `1px` borders, subtle dividers |
| `--bg-hot-pink` | `#E4045E` | Manifesto Canvas | About page full-bleed backdrop |
| `--color-text-dark` | `#181818` | Primary Ink | Body copy, headings, dark UI labels |
| `--color-text-muted` | `#524B48` | Secondary Ink | Supporting paragraphs, captions, metadata |
| `--color-hairline` | `rgba(24, 24, 24, 0.10)` | Structural Divider | `1px` horizontal rules, table/grid borders |
| `--color-hairline-warm` | `rgba(201, 24, 24, 0.20)` | Warm Divider | Editorial rules on ivory/oat cards |
| `--win95-silver` | `#C0C0C0` | Retro Chrome | Program draggable Win95 windows only |

---

## 3. Typography & Hierarchy

Three purposeful type families cover every register across the site:

| Role | Font Family | Scale / Weight | Tracking | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Display Hero** | `Bodoni Moda` | `clamp(...)` / `calc(* var(--u))`, `700–900` | `-0.03em` | High-contrast editorial serif for `SHE BUILDS`, `PROGRAM`, `ABOUT` |
| **Section Title** | `Bodoni Moda` / `Plus Jakarta Sans` | `1.35rem–2.25rem`, `600–700` | `-0.015em` | Tight leading (`1.12–1.22`) |
| **Body Copy** | `Plus Jakarta Sans` | `0.95rem–1.05rem`, `400–500` | `0.005em` | Line height `1.55–1.75`; max reading measure `68ch–72ch` |
| **Technical Eyebrow** | `JetBrains Mono` | `11px–12px`, `500–600`, `UPPERCASE` | `0.10em` | Cohort dates (`COHORT 01 · JAN 1, 2027`), step numbers (`01 / 02 / 03`), badges |
| **Retro UI** | `Silkscreen` / `VT323` | `12px–16px`, `400` | `0.02em` | Exclusively inside Win95 windows & pixel-art HUD captions |

---

## 4. Layout & Spacing System

- **Desktop-First Proportional Unit**: Hero/fixed-viewport experiences (`Home`, `Program`) scale cleanly with `--u: min(1vw, 1.80528vh)` so the composition stays framed on `16:9` and `16:10` displays without overflow.
- **Document Reading Pages (`Terms`)**: Centered single reading column (`max-width: 780px` container, `68ch–72ch` prose width) with generous vertical rhythm (`40px–64px` between sections) and `1px` hairline separators.
- **Header & Navigation Bar**:
  - Single-row horizontal bar at the top edge (`padding: 2.2% 5.8%` or `20px clamp(20px, 5vw, 64px)`).
  - Left: `SHE BUILDS` wordmark (`Bodoni Moda`, crimson or white depending on backdrop).
  - Center/Right Nav: `Home`, `Program`, `In the Making`, `About` — active link marked with a crisp `1.5px` bottom underline (`::after`) and full opacity; inactive links at `0.72` opacity rising to `1.0` on hover.
  - Right CTA: One high-contrast `Apply ↗` pill button (`border-radius: 999px`).

---

## 5. Component Specifications

### Primary CTA Pill (`Apply ↗`)
- **Light Canvas**: `#C31311` background, `#FAF4F1` text, `999px` pill radius, `font-weight: 600`, `padding: 10px 22px`, `1px solid transparent`. Hover shifts to `#9E0E0C` with `-1px` translateY.
- **Dark / Hot-Pink / Scrim Canvas**: Inverted high-contrast pill (`#FFFFFF` or `#FAF4F1` surface with `#181818` or `#E4045E` ink) so readability never drops below WCAG AA.
- **Focus Ring**: `outline: 2px solid currentColor; outline-offset: 3px;` on `:focus-visible`.

### Editorial Cards (Timeline & Metadata)
- **Surface**: `#FAF3EF` or `#F4ECE6` oat tint.
- **Border**: `1px solid rgba(201, 24, 24, 0.24)` (never thick `2px+` glowing borders).
- **Radius**: `14px–18px` (`calc(1.15 * var(--u))` on proportional pages).
- **Hover**: Subtle `-3px` lift, border crispness to `#C91818`, background warm-up to `#FFF9F5`.

### Monospace Eyebrows & Section Badges
- Always rendered in `JetBrains Mono`, `11px–12px`, uppercase, `letter-spacing: 0.1em`, tabular numerals (`font-variant-numeric: tabular-nums`).

---

## 6. Elevation & Depth Rules

1. **Default State**: Flat architectural layering via surface contrast (`#FAF4F1` vs `#F4ECE6`) and `1px` hairlines.
2. **Interactive Lift**: Subtle ambient shadow only on hover (`0 10px 28px rgba(24, 24, 24, 0.06)`).
3. **Retro Windows (`Program`)**: Authentic Win95 `2px` outset bevels (`#FFFFFF` top/left, `#808080` / `#000000` bottom/right), `0px` border radius.
4. **Pixel World (`In the Making`)**: Top gradient scrim (`linear-gradient(to bottom, rgba(16, 6, 32, 0.62), transparent)`) behind nav text so navigation stays legible without boxing the sky.

---

## 7. Motion & Performance Standards

- **GPU-Only Transitions**: Animate `transform` and `opacity` only; clear `will-change` after entrance timelines finish.
- **On-Demand Canvas Loops**: Interactive canvases (`butterfly-liquid.js`) stop `requestAnimationFrame` when idle and pause automatically on `document.visibilitychange`.
- **Media Budget**: Hero raster assets use high-efficiency `.webp` with `decoding="async"` and `fetchpriority="high"`.
- **Reduced Motion**: Honor `@media (prefers-reduced-motion: reduce)` across every stylesheet.

---

## 8. Responsive Breakpoints

- **Desktop (`>= 1024px`)**: Full proportional hero framing (`--u`), multi-column meta grids, full desktop nav.
- **Tablet / Small Laptop (`768px – 1023px`)**: Compact nav spacing, fluid `clamp()` typography, 2-column grids.
- **Mobile (`< 768px`)**: Stacked editorial footer, horizontal-scrollable or wrapped clean nav, single-column cards (`>= 16px` body copy).

---

## 9. Do's & Don'ts

- **DO** pair `Bodoni Moda` display type with `JetBrains Mono` eyebrows and `Plus Jakarta Sans` body text.
- **DO** keep launch and cohort dates consistent everywhere: **January 1, 2027**.
- **DO** keep `1px` hairlines and generous whitespace around legal/editorial blocks.
- **DON'T** add `package.json`, heavy runtime CSS frameworks, or unrequested shadow/blur clutter.
- **DON'T** flatten or replace the procedural pixel-art canvas on `in-the-making.html` with a static image or video.
