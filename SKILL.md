---
name: vint-ui-design
description: Design and build light-first, editorial-minimalism web interfaces and tool UIs using unified hairline tokens and 7 canonical components. Use when styling a new web app or tool UI, refactoring an interface to match vintlin.com, or auditing layout density and dual-theme contrast.
---

Build restrained, **light-first** web interfaces and tool UIs grounded in **editorial minimalism**, **hairline** geometry, and the unified design language of `vintlin.com`, `Brief`, and `vint-draw`.

## Core visual invariants

1. **`light-first` dual theme**: Author Light (`#FFFFFF` canvas, `#09090B` ink) on `:root` as the primary default, map Dark (`#050505` canvas, `#F4F4F5` ink) on `html.dark` / `:root[data-theme="dark"]`, and toggle both `data-theme` and `.dark` via an inline `<head>` script before paint.
2. **`2-weight cap` typography**: Use `Inter Variable` (with CJK fallback) and `DM Mono` strictly at weights `400` and `500` (`DM Mono` always `400`). Express hierarchy through ink contrast (`--ink`, `--body`, `--muted`, `--subtle`) and `12.5px`–`15px` scale.
3. **`single-card divider` (`flat surface`)**: Group multi-field forms and control panels inside one `.ds-frame` separated by `1px solid var(--line)` horizontal dividers (`border-t`). Keep surfaces flat by placing rows directly inside the outer frame.
4. **`fill/stroke mutual exclusion` & `sibling symmetry`**: Give each card or badge either a borderless macaron fill (`stroke: none`) or a neutral `--surface` with a `1px` hairline border. Keep sibling cards identical in height, icon column presence, and text alignment.
5. **Front-view `1px` hairline figures**: Render tool previews and interactive diagrams as transparent-plate, front-view SVG wireframes (`vector-effect="non-scaling-stroke"`, `1px` stroke) coupled to form focus. For embedded isometric SVGs, add `.ds-iso-figure` so host `--bg` / `--ink` / `--accent` pass through as `--iso-surface` / `--iso-ink` / `--iso-accent` without an SVG background.

## Workflow

Execute in order. Satisfy each step's exit check before proceeding.

### 1. Lock layout and strip copy noise
Select Blog reading flow (`--measure: 39rem` / `46rem`) or one of the 3 sub-app width tiers—`focus` (`42rem`), `workspace` (`1080px`, `1.08fr` / `0.92fr` sticky figure), or `canvas` (`100vw × 100dvh`)—using [`references/layout-and-surface.md`](references/layout-and-surface.md). Keep labels to short native phrases and fold field hints into concise `placeholder` copy.

*Done when*: page layout mode, vertical rhythm (`40 / 24 / 16`), and concise label + `placeholder` copy are locked for every region.

### 2. Inject canonical tokens
Apply [`references/tokens.css`](references/tokens.css) (or load [`references/design-tokens.json`](references/design-tokens.json) into Tailwind v4 `@theme` / JS renderers), add the inline theme-init script to `<head>`, and wire `.ds-frame`, `.ds-divider`, `.ds-input`, `.ds-link`, and `.ds-section-label`. For greenfield Vite/Astro setup or self-hosted `Inter Variable` / `DM Mono` fonts, follow [`references/stack-icons-motion.md`](references/stack-icons-motion.md).

*Done when*: `:root` (Light) and `html.dark` (Dark) tokens resolve, weights stay at `400`/`500`, and all component colors reference CSS custom properties.

### 3. Compose from the 7 hairline components
Assemble flat layouts and forms from the 7 blueprints in [`references/components.md`](references/components.md): `Minimal TopBar` (breadcrumb `vintlin.com / AppName`, trailing `GitHub` → `Theme toggle`, or `Floating Canvas Dock` for `canvas` apps; sub-apps omit `<footer>`), `Single-Card Hairline Form`, `Inline Segmented / Flow Choice`, `Action Bar & Mono Status`, `Editorial Link & Marker Highlight`, `Horizontal Hairline Project Rail`, and `Front-View 1px Hairline Interactive Figure` (bind `focusedRegion` and `hoveredRegion` bidirectionally). When adding interactive overlays/controls (dialogs, menus, selects, tooltips, tabs, switches), icons, motion, or toasts, follow [`references/stack-icons-motion.md`](references/stack-icons-motion.md).

*Done when*: every UI region matches a canonical component skeleton with flat single-card structure, symmetric siblings, and token-skinned controls.

### 4. Run dual-theme and reduction audit
Inspect every view against all 10 binary checks in [`references/qa-checklist.md`](references/qa-checklist.md) across Light and Dark themes, desktop and mobile widths, and `prefers-reduced-motion: reduce`. Run the project's typecheck/build command to confirm zero errors.

*Done when*: all 10 checks in [`references/qa-checklist.md`](references/qa-checklist.md) pass and the project check/build exits `0`.

## Reference pointers

- [`references/layout-and-surface.md`](references/layout-and-surface.md) — **Read in Step 1.** Reading vs workspace layout grids, `40 / 24 / 16` spacing rhythm, copy-reduction rules, and flat-surface invariants.
- [`references/tokens.css`](references/tokens.css) — **Read in Step 2.** Copy-paste CSS variables (`:root` + `html.dark`), FOUC `<head>` script pattern, and `.ds-*` atomic primitives.
- [`references/design-tokens.json`](references/design-tokens.json) — **Read in Step 2 when configuring non-CSS/Tailwind pipelines or SVG/Canvas renderers.** Machine-readable SSOT for Light/Dark palettes, 4-tone hairline ramp, macaron accents, typography, radii, rhythm, motion, and icon tokens.
- [`references/components.md`](references/components.md) — **Read in Step 3.** Use cases, DOM conventions, states, and minimal code skeletons for the 7 canonical hairline components.
- [`references/stack-icons-motion.md`](references/stack-icons-motion.md) — **Read in Step 2 for greenfield Vite/Astro stack & fonts, or Step 3 when adding accessible overlays (`coss ui` / Base UI), icons, motion, or toasts.**
- [`references/qa-checklist.md`](references/qa-checklist.md) — **Read in Step 4.** 10 binary pass/fail release gates covering weights, nesting, dual theme, copy density, reduced motion, mobile ergonomics, icon weight, and accessible overlays.
