# Layout, Surface & Copy Reduction

Structural rules for keeping `vint-ui-design` interfaces quiet, scannable, and faithful to editorial minimalism.

## 1. Page Geometries & Vint Sub-App Width Tiers

Pick one primary geometry per route. Main-site editorial pages use Blog reading flow (`--measure: 39rem` / `--measure-wide: 46rem`); all `vintlin.com` sub-apps follow the **3 semantic width tiers** (`focus`, `workspace`, `canvas`):

| Tier / Geometry | Max Width / Viewport | Columns & Alignment | Typography Scale | Use When |
| :--- | :--- | :--- | :--- | :--- |
| **Editorial Reading Flow** (Blog) | `--measure: 39rem` (`--measure-wide: 46rem` for archive/grids) | Single centered column; horizontal rails bleed edge-to-edge via `--rail-inset` | `15px / 1.87` body, `17px` titles (`500`), `12.5px` mono kickers | Main-site essays, changelogs, landing intros, project archives |
| **`focus`** (Single-Column / Grid Tool) | `--focus-max: 42rem` (`672px`, aligned with Blog `39rem–46rem`) | Single centered column with `Minimal TopBar` (`max-w-[42rem]`) | `15px / 1.75` base, `14px` controls, `12.5px` mono metadata | Focused calculators, trackers, grid utilities (e.g., `LifeCount`) |
| **`workspace`** (Two-Column Tool) | `--workspace-max: 1080px` (`67.5rem`) | `grid-cols-1 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]`, `gap-7`, right panel `lg:sticky lg:top-8` | `15px / 1.75` base, `14px` inputs/buttons, `13.5px` row labels (`500`) | Generators, configurators, form + live hairline preview (e.g., `Brief`) |
| **`canvas`** (Full-Viewport Experiment) | `100vw × 100dvh` | Edge-to-edge interactive viewport; bottom `Floating Canvas Dock` (no forced TopBar) | Compact `12.5px–14px` dock labels & mono readouts | Physics sandboxes, WebGL/SVG graphic experiments (e.g., `CrispySquishy`) |

Mobile collapse (`< 1024px`): collapse `workspace` columns to a single stack with `px-5 py-6` (`sm:px-8 sm:py-8`), and dock a slim floating primary action bar at the bottom (`pb-16 lg:pb-0`) when the main CTA sits below a long form.

**Sub-App Shell & Footer Rule**: Tool and experiment sub-apps omit page-level `<footer>` by default—every navigation exit (`vintlin.com`, GitHub, theme toggle) lives in the `Minimal TopBar` (`focus` / `workspace`) or `Floating Canvas Dock` (`canvas`). Only the main Blog (`vintlin.com`) retains a copyright `<footer>`.

## 2. Spacing Rhythm & Whitespace

- Follow the `40 / 24 / 16` vertical rhythm:
  - `--space-section: 2.5rem` (`40px`) between major page sections
  - `--space-block: 1.5rem` (`24px`) between form/panel blocks
  - `--space-item: 1rem` (`16px`) inside rows and list items
- Keep canvas whitespace generous (`>= 30%` open area around figures and rails). Let `var(--bg)` breathe instead of wrapping the entire page in tinted outer boxes.

## 3. Flat Surface & Anti-Nesting Rules

- **Single-card divider**: Multi-question forms and grouped settings live inside **one** `.ds-frame` divided by `1px solid var(--line)` horizontal hairlines (`border-t`), never separate cards stacked per field or cards inside cards.
- **Fill/stroke mutual exclusion**: Every card, badge, or pill uses **either** a borderless macaron semantic fill (`var(--accent-*-fill)`, `border: none`) **or** a neutral `--surface` with a `1px` `--line` stroke—never both saturated fill and stroke on the same surface.
- **Sibling symmetry**: Cards sharing a grid or rail (`.project-rail-item`, 2-column tool grids) share identical aspect ratios (`5:4` for hairline previews), identical caption slot ordering, and identical padding.
- **Transparent figure surfaces**: Interactive SVG blueprints sit on `var(--surface)` / `var(--hairline-plate)` with crisp hairline strokes (`var(--muted)` / `var(--line)` / `var(--ink)`), never heavy dark or gray fill slabs. For embedded isometric SVGs, use `.ds-iso-figure` to pass host `--bg` / `--ink` / `--accent` through `--iso-surface` / `--iso-ink` / `--iso-accent` with no SVG background; stay single-plate Hairline by default, and if optional 3-face solid shading is used in Dark mode, set explicit `top`/`left`/`right` tones so `top` stays brightest.

## 4. Copy Reduction Rules

Strip UI prose before coding components:

1. **Fold field explanations into `placeholder`**: Replace multi-line helper paragraphs under labels with one concrete example inside the input `placeholder` (e.g., `"谁来用、在哪用（如：主要自己用，在电脑浏览器或终端打开）"`).
2. **Keep labels in one native language**: Omit decorative English kickers above Chinese headings (`01 · PROJECT TYPE` → `01 产品类型`). Reserve `DM Mono` tags for compact indices (`01`), status counters (`3/9`), and short tokens (`未填`, `仅存本地`).
3. **One status word over explanatory badges**: Prefer quiet inline mono words (`仅存本地`, `已复制`) over bordered multi-word pills.
4. **2-weight contrast**: Keep every heading, label, and CTA at `400` or `500`, relying on `--ink` vs `--muted` rather than heavy font weights.
