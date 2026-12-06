# Abdul Rehman — Brand Identity Asset & Usage Guide

## 1. Identity System Overview
The **Cantilever AR** personal brand identity pairs a precision geometric monogram (`AR` united on a shared architectural spine with a warm-orange keystone crossbar) with a custom-tracked Swiss wordmark (`ABDUL REHMAN`). Every SVG in `01-svg/` uses pure vector paths with zero external font dependencies.

## 2. File Inventory
- `01-svg/` — Editable vector master files (primary horizontal lockups, secondary stacked lockups, standalone monograms, standalone wordmarks, and compact SVG favicons in dark, light, and monochrome variants).
- `02-png/` — High-resolution transparent PNGs (`2400px` lockups, `1024×1024` monograms) plus `favicons/` (`16×16`, `32×32`, `64×64`, `180×180`, `512×512`).

## 3. Color Tokens
```css
:root {
  --ar-bg-primary: #08090D;   /* Near Black — primary canvas */
  --ar-bg-surface: #101525;   /* Deep Navy — secondary surface */
  --ar-ink-light:  #E9EAF0;   /* Soft Light Grey — primary dark-mode ink */
  --ar-accent:     #F18A50;   /* Warm Orange — keystone accent (<= 8% area) */
}
```
- **Monochrome Rule:** On single-color print, embossing, watermarks, or résumés, use `*-mono-black.svg` or `*-mono-white.svg`. The AR silhouette remains 100% legible without the orange keystone.

## 4. Clear Space & Minimum Dimensions
- **Clear Space (`x`):** Maintain a minimum unobstructed margin equal to `0.5×` the monogram height (`x`) on all four sides.
- **Minimum Sizes:**
  - Standalone Monogram / Favicon: `16px` digital (`6mm` print)
  - Primary Horizontal Lockup: `140px` wide digital (`35mm` print)
  - Secondary Stacked Lockup: `96px` wide digital (`25mm` print)

## 5. Web & Portfolio Integration (`iamabdulrehman.vercel.app`)
```html
<link rel="icon" type="image/svg+xml" href="/ar-favicon.svg" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon-180x180.png" />
```

## 6. Incorrect Usage (Do Not)
- Do not stretch, skew, or alter the `27.2°` diagonal symmetry of the monogram.
- Do not recolor the entire monogram or wordmark in Warm Orange (`#F18A50`).
- Do not add drop shadows, outer glows, gradients, or enclosing borders/circles around the standalone mark.
- Do not pair the monogram with unapproved display fonts or tighter tracking (`< +0.18em`).
