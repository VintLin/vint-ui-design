<p align="right">
  <strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="vint-ui-design: light-first editorial minimalism and 1px hairline web UIs">
</p>

<p align="center">
  <a href="./SKILL.md"><img src="https://img.shields.io/badge/Agent_Skill-vint--ui--design-2563EB?style=flat-square" alt="Agent Skill vint-ui-design"></a>
  <a href="./references/components.md"><img src="https://img.shields.io/badge/components-7_Blueprints-059669?style=flat-square" alt="7 Hairline Components"></a>
  <a href="./references/tokens.css"><img src="https://img.shields.io/badge/theme-Light_%2F_Dark-18181B?style=flat-square" alt="Light and Dark Theme"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-52525B?style=flat-square" alt="MIT License"></a>
</p>

Build calm, **light-first** web interfaces and tool UIs using one unified design-token system and **7 reusable hairline components**—complete with automatic dark mode, accessible overlays (`coss ui` / Base UI), an 11-point pre-delivery QA checklist, and a zero-dependency audit CLI.

## Showcase

### 7 Canonical Hairline Components

| # | Component | When to Use | Key Structure & Behavior |
| :---: | :--- | :--- | :--- |
| **01** | **Minimal TopBar / Canvas Dock** | Every `focus`/`workspace` header or `canvas` dock | `vintlin.com / AppName` breadcrumb (or bottom dock back link) + trailing `28×28` GitHub & theme buttons; no sub-app footer |
| **02** | **Single-Card Hairline Form** | Structured multi-field forms and settings panels | One outer `.ds-frame` with `1px` row dividers, `DM Mono` indices (`01`, `02`), and `placeholder` hints |
| **03** | **Inline Segmented / Flow Choice** | Scenario archetypes, output modes, or compact filters | Flex-wrapped `.ds-choice` radio pills with `--ink` active border and `--surface-subtle` fill |
| **04** | **Action Bar & Mono Status** | Primary copy/export actions paired with utilities | Full-width `.ds-btn-primary`, `.ds-btn-ghost` secondary controls, and quiet `DM Mono` status cue |
| **05** | **Editorial Link & Marker Highlight** | Reading prose, citations, and key thesis phrases | `1px` underline `.ds-link` links and scroll-drawn two-pass `.ds-marker` highlight |
| **06** | **Horizontal Hairline Project Rail** | Showcasing 3–6 sibling items in a reading stream | Snap-scrolling `5:4` `.ds-frame` cards on `--hairline-plate` with lift-on-hover |
| **07** | **Front-View 1px Hairline Figure** | Sticky live blueprint beside a form or configurator | Transparent `1px` `non-scaling-stroke` SVG regions bidirectionally synced to form focus/hover |

### Tokens & Web Stack Layers

| Layer | Default Stack & Tokens | Source of Truth |
| :--- | :--- | :--- |
| **Palette & Layout Rhythm** | Light `#FFFFFF` (`:root`) + Dark `#050505` (`html.dark`), `focus` (`42rem`) / `workspace` (`1080px`) / `canvas` (`100vw×100dvh`), `40 / 24 / 16` rhythm | [`references/tokens.css`](./references/tokens.css) · [`references/layout-and-surface.md`](./references/layout-and-surface.md) |
| **Typography** | Self-hosted `Inter Variable` + `DM Mono` strictly at `400` / `500` weights (`DM Mono` always `400`) | [`references/design-tokens.json`](./references/design-tokens.json) · [`references/stack-icons-motion.md`](./references/stack-icons-motion.md) |
| **Web App / Editorial** | `Vite + React 19 + TypeScript + Tailwind CSS v4`, or `Astro` with React islands | [`references/stack-icons-motion.md`](./references/stack-icons-motion.md) |
| **Overlays & Controls** | `coss ui` + `@base-ui/react` (`Select`, `Combobox`, `Calendar`/`DatePicker`, `Dialog`, `Drawer`, `Menu`, `Tooltip`, `Popover`, `Tabs`, `Switch`) via `@theme inline` bridge | [`references/stack-icons-motion.md`](./references/stack-icons-motion.md) |
| **Icons, Motion & Toasts** | `lucide-react` (`strokeWidth` `1.5`/`1.6`), `morphicons`, `motion/react` (`160–220ms`), `sonner` | [`references/stack-icons-motion.md`](./references/stack-icons-motion.md) |

## Features

- **Light-First Dual Theme Without FOUC**: `:root` defaults to Light (`#FFFFFF` canvas, `#09090B` ink) while `html.dark` / `[data-theme="dark"]` maps Dark (`#050505` canvas, `#F4F4F5` ink) via an inline `<head>` script before first paint.
- **2-Weight Typography Cap (`400` / `500`)**: Eliminates heavy `600+` bold clutter; builds clear hierarchy through ink contrast (`--ink`, `--body`, `--muted`, `--subtle`) and `12.5px`–`15px` scale.
- **Flat Surfaces & Anti-Nesting**: Replaces nested card-inside-card boxes with single `.ds-frame` containers divided by `1px` hairlines, plus strict mutual exclusion between macaron fills and hairline strokes.
- **Noise-Free UI Copy**: Moves verbose helper text beneath labels into concise `placeholder` examples and replaces decorative prefixes with single-language native labels.
- **11-Point Binary QA Gate & Automated CLI**: Verifies weights, zero nested cards, sibling symmetry, dual-theme contrast, `prefers-reduced-motion`, mobile ergonomics (`< 1024px` collapse & `16px` inputs), hairline icons, and Base UI accessibility—backed by `node scripts/audit-ui.mjs`.

## Quick Start

Install via CLI or point your coding agent directly to `https://github.com/VintLin/vint-ui-design`:

```bash
npx skills add VintLin/vint-ui-design
```

Example prompts:

```text
Use $vint-ui-design to style this tool UI with a single-card hairline form on the left and an interactive 1px SVG blueprint on the right.
```

```text
Use $vint-ui-design to add accessible Dialog, Select, and Sonner toast feedback matching the light-first hairline tokens.
```

```text
Use $vint-ui-design to audit this page against the 11-item QA checklist and refactor nested cards and bold weights.
```

Run the zero-dependency audit script locally (static scan by default; pass `--url` for optional headless Chrome dual-theme checks):

```bash
node scripts/audit-ui.mjs ./src
node scripts/audit-ui.mjs ./src --url http://127.0.0.1:4321 --shot ./qa-shots
```

## Architecture & Files

`vint-ui-design` follows a 4-step progressive workflow—*(1) Lock layout & strip copy noise → (2) Inject canonical tokens → (3) Compose from the 7 hairline components & stack defaults → (4) Run the 11-point dual-theme QA audit*:

- [`SKILL.md`](./SKILL.md) — Core visual invariants, task routing table, 4-step execution workflow, and reference pointers.
- [`references/components.md`](./references/components.md) — Use cases, DOM conventions, states, and minimal skeletons for all 7 hairline components.
- [`references/tokens.css`](./references/tokens.css) — Copy-paste `:root` / `html.dark` CSS variables, inline `<head>` theme-init pattern, and `.ds-*` primitives.
- [`references/design-tokens.json`](./references/design-tokens.json) — Machine-readable token SSOT for Tailwind v4 `@theme`, JS renderers, 4-tone hairline ramp, and macaron accents.
- [`references/stack-icons-motion.md`](./references/stack-icons-motion.md) — Web stack defaults (`Vite`/`Astro`), `coss ui` + Base UI skinning, `Lucide` / `Morphicons` weights, `Motion` curves & guardrails, and `Sonner` toast rules.
- [`references/layout-and-surface.md`](./references/layout-and-surface.md) — Reading flow (`--measure: 39rem`) and 3 sub-app width tiers (`focus` `42rem`, `workspace` `1080px`, `canvas` `100vw×100dvh`), `40 / 24 / 16` rhythm, mobile boundaries, and copy-reduction rules.
- [`references/qa-checklist.md`](./references/qa-checklist.md) — 11 binary pass/fail pre-delivery acceptance gates and optional independent visual review protocol.
- [`scripts/audit-ui.mjs`](./scripts/audit-ui.mjs) — Zero-dependency Node 22+ CLI for static source checks and optional headless Chrome Light/Dark + Desktop/Mobile verification.

## When NOT to Use

- **High-impact marketing or brand campaign landing pages** driven by expressive hero photography, loud display typography, or custom art direction.
- **Multi-direction visual exploration** where you want divergent aesthetic concepts side by side rather than one unified editorial-minimalist system.
- **Heavily gamified, skeuomorphic, or dark-only entertainment interfaces** that intentionally break flat surfaces, monochrome ink hierarchy, or the `400`/`500` weight cap.

## Star History

<a href="https://www.star-history.com/#VintLin/vint-ui-design&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=VintLin/vint-ui-design&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=VintLin/vint-ui-design&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=VintLin/vint-ui-design&type=Date" />
 </picture>
</a>

## License

[MIT](./LICENSE)
