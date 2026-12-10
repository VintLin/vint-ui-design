# Stack, Controls, Icons & Motion

Prescriptive engineering choices that complement the 7 hairline primitives in [`components.md`](components.md). Apply these defaults whenever scaffolding a new web UI or adding interactive overlays, icons, animations, and toast feedback.

---

## 1. Canonical Web Stack

- **Web App / SPA**: Vite + React 19 + TypeScript + Tailwind CSS v4 (`@tailwindcss/vite`).
- **Self-Hosted Typography**: Install `@fontsource-variable/inter` and `@fontsource/dm-mono` and import them in the root entry so `400` / `500` weights render deterministically without CDN font flash.
- **Static & Editorial Sites (Astro)**: Reuse the exact same [`tokens.css`](tokens.css) variables and `.ds-*` classes; mount React 19 islands (`client:load` / `client:visible`) only for stateful controls or floating overlays.

---

## 2. Base UI & Styled Controls (`coss ui` + `@base-ui/react`)

Split component implementation cleanly by interaction complexity:

| UI Scope | Implementation Source | When to Use |
| :--- | :--- | :--- |
| **Flat layout & forms** | [`components.md`](components.md) (7 Hairline primitives) | TopBar, `.ds-frame` single-card forms, `.ds-choice` pills, action bars, inline links, project rails, `1px` SVG figures |
| **Accessible controls & overlays** | **coss ui** + **Base UI** (`@base-ui/react`) | `Dialog`, `Drawer` / `Sheet`, `Menu` / `Dropdown`, `Select`, `Tooltip`, `Popover`, `Tabs`, `Switch` |

- **Packages**: [coss ui](https://coss.com/ui/docs) ([GitHub](https://github.com/cosscom/ui)) + `@base-ui/react` ([base-ui.com](https://base-ui.com)) + `class-variance-authority` + `clsx` + `tailwind-merge`.
- **Use Base UI primitives for keyboard and focus behavior**: Portal placement, Escape dismissal, roving tabindex, and focus trapping must come from `@base-ui/react` rather than custom `<div>` overlays.
- **Token Skinning Overrides** (apply to every `coss ui` / Base UI component):
  - **Surface & Hairline**: Use `bg-[var(--surface)]` (or `bg-[var(--panel-strong)]` for floating popovers/dialogs) and `border border-[var(--line)]` (hover/open `border-[var(--line-strong)]`), with zero heavy drop shadows.
  - **2-Weight Cap**: Override any `font-semibold` / `font-bold` defaults to `font-normal` (`400`) or `font-medium` (`500`), mapping text colors to `var(--ink)`, `var(--body)`, and `var(--muted)`.
  - **Radii**: Align triggers and popovers to `--radius-sm` (`6px`), `--radius-md` (`10px`), and `--radius-lg` (`14px`).

---

## 3. Icons (`Lucide React` + `Morphicons`)

- **Standard UI Icons**: Use `lucide-react` ([lucide.dev](https://lucide.dev)) across navigation, buttons, and inputs. Use crisp vector icons instead of Unicode emojis in interface chrome.
  - **Hairline Stroke Alignment**: Set `strokeWidth={1.5}` for standard `18–24px` icons and `strokeWidth={1.6}` for compact `14–16px` icons so strokes match `1px` hairline borders.
  - **Color Inheritance**: Keep `currentColor` (`text-[var(--muted)]` resting, `hover:text-[var(--ink)]` active).
- **Binary State-Morphing Icons**: Use `morphicons` ([github.com/guillermolg00/morphicons](https://github.com/guillermolg00/morphicons)) exclusively for two-state transitions (theme toggle, copy → check, menu expand/collapse, play/pause).

---

## 4. Motion & Toast Feedback (`Motion` + `Sonner`)

- **Motion Library**: Use `motion/react` ([motion.dev](https://motion.dev)) for stateful mount/unmount and layout transitions.
- **Timing & Curve**: Keep transitions restrained, crisp, and damped—default `160ms–220ms` with `cubic-bezier(0.22, 1, 0.36, 1)` (see `motion` tokens in [`design-tokens.json`](design-tokens.json)).
- **Composited Properties Only**: Animate `transform`, `opacity`, `border-color`, and `color` exclusively. Keep layout box properties (`width`, `height`, `top`, `left`) and backdrop blur static during transitions to avoid layout reflow and blur readback.
- **Reduced Motion**: Wrap React trees in `<MotionConfig reducedMotion="user">` and pair CSS transitions with `@media (prefers-reduced-motion: reduce)` so translation animations disable cleanly while preserving state clarity.
- **Toast Notifications**: Use `sonner` ([github.com/emilkowalski/sonner](https://github.com/emilkowalski/sonner)).
  - **Hairline Toast Styling**: Configure `<Toaster>` toast surfaces with `background: var(--surface)`, `border: 1px solid var(--line-strong)`, `color: var(--ink)`, `border-radius: var(--radius-md)`, and `box-shadow: none`.
  - **Copy**: Keep messages to short confirmation phrases (e.g., `"已复制"`, `"已保存"`).
