<p align="right">
  <strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="./SKILL.md"><img src="https://img.shields.io/badge/Agent_Skill-vint--ui--design-18181B?style=flat-square" alt="Agent Skill vint-ui-design"></a>
  <img src="https://img.shields.io/badge/components-7_Blueprints-2563EB?style=flat-square" alt="7 Blueprints">
  <img src="https://img.shields.io/badge/theme-Light_%2F_Dark-059669?style=flat-square" alt="Light and Dark Theme">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-52525B?style=flat-square" alt="MIT License"></a>
</p>

# vint-ui-design

Build **light-first**, editorial-minimalism web interfaces and tool UIs using one unified design-token system and **7 canonical hairline components** synthesized from [`vintlin.com`](https://vintlin.com), `Brief`, and `vint-draw`.

## Core Visual Invariants

| Invariant | Rule |
| :--- | :--- |
| **Light-first dual theme** | `:root` defaults to `#FFFFFF` Light; `html.dark` / `[data-theme="dark"]` maps `#050505` Dark with an inline `<head>` anti-FOUC script. |
| **2-weight cap** | Strictly `400` (regular) and `500` (medium) across `Inter Variable` + CJK fallback and `DM Mono` (`400` only)—never `600+`. |
| **Single-card divider** | Group multi-field forms inside one `.ds-frame` divided by `1px` `var(--line)` hairlines instead of nested cards. |
| **Fill/stroke mutual exclusion** | Cards and pills carry either a borderless macaron fill or a neutral `--surface` with a `1px` hairline stroke; sibling cards share identical slot geometry. |
| **1px hairline figures** | Interactive blueprints use transparent/plate SVG surfaces with `1px` `non-scaling-stroke` lines synced with form focus. |

## 7 Canonical Hairline Components

| # | Component | Purpose |
| :---: | :--- | :--- |
| **01** | **Minimal TopBar** | Single-row header with brand mark, optional back link, and theme toggle |
| **02** | **Single-Card Hairline Form** | One `.ds-frame` with `1px` row dividers, `DM Mono` indices, and `placeholder` guidance |
| **03** | **Inline Segmented / Flow Choice** | Compact wrapped `.ds-choice` radio pills inside form rows |
| **04** | **Action Bar & Mono Status** | Full-width `.ds-btn-primary` + `.ds-btn-ghost` utilities + quiet mono status cue |
| **05** | **Editorial Link & Marker Highlight** | `1px` underline `.ds-link` / `.ds-link-external` and scroll-drawn `.ds-marker` |
| **06** | **Horizontal Hairline Project Rail** | Full-bleed snap-scrolling `5:4` `.ds-frame` cards with title and mono meta |
| **07** | **Front-View 1px Hairline Figure** | Transparent SVG wireframe bidirectionally linked to form focus/hover |

## Quick Start

Install via CLI or point your coding agent directly to this repository:

```bash
npx skills add VintLin/vint-ui-design
```

Example prompts:

```text
Use $vint-ui-design to style this tool UI with a single-card hairline form on the left and an interactive 1px SVG blueprint on the right.
```

```text
Use $vint-ui-design to audit this page against the 10-item QA checklist and refactor nested cards and bold weights.
```

## Reference Files

- [`SKILL.md`](./SKILL.md) — Core invariants, 4-step workflow, and progressive-disclosure pointers.
- [`references/design-tokens.json`](./references/design-tokens.json) — Machine-readable Light/Dark palettes, 4-tone hairline ramp, macaron accents, typography, radii, rhythm (`40 / 24 / 16`), motion, and icon tokens.
- [`references/tokens.css`](./references/tokens.css) — Ready-to-use CSS variables, `html.dark` overrides, anti-FOUC snippet, and `.ds-*` primitives.
- [`references/components.md`](./references/components.md) — Use cases, DOM structures, states, and minimal code skeletons for all 7 components.
- [`references/stack-icons-motion.md`](./references/stack-icons-motion.md) — Canonical web stack (Vite/Astro), `coss ui` + Base UI overlay rules, `Lucide` / `Morphicons` weights, `Motion` physics, and `Sonner` toast skinning.
- [`references/layout-and-surface.md`](./references/layout-and-surface.md) — Reading flow vs workspace grids, whitespace rules, and copy-reduction transforms.
- [`references/qa-checklist.md`](./references/qa-checklist.md) — 10 binary pre-delivery acceptance gates.

## License

[MIT](./LICENSE)
