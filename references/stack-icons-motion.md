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
| **Dropdowns, calendars & overlays** | **coss ui** + **Base UI** (`@base-ui/react` + `react-day-picker`) | `Select`, `Combobox`, `Calendar` / `DatePicker` (`Popover` + `Calendar`), `Dialog`, `Drawer` / `Sheet`, `Menu` / `Dropdown`, `Tooltip`, `Popover`, `Tabs`, `Switch` |

- **Mandatory Routing (React apps)**: Whenever a React view needs a dropdown (`Select` / `Combobox`), date/calendar picker (`Calendar` + `Popover`), or floating overlay, **install and use `coss ui`** rather than hand-rolling native `<select>`, `<input type="date">`, or custom `<div>` popups. (In an existing codebase that already uses another accessible primitive library such as Radix/shadcn, reuse and skin that existing library instead of adding a second one.)
- **Packages & CLI**: [coss ui](https://coss.com/ui/docs) ([GitHub](https://github.com/cosscom/ui)) + `@base-ui/react` ([base-ui.com](https://base-ui.com)) + `class-variance-authority` + `clsx` + `tailwind-merge` (plus `react-day-picker` for `Calendar`). Add components on demand:
  ```bash
  npx shadcn@latest add @coss/select @coss/popover @coss/calendar @coss/dialog
  ```
- **Use Base UI primitives for keyboard and focus behavior**: Portal placement, collision flipping, Escape dismissal, roving tabindex, typeahead, and focus trapping must come from `@base-ui/react` rather than custom `<div>` overlays.

### Zero-Conflict Tailwind v4 Token Bridge (`coss ui` → `tokens.css`)

> [!IMPORTANT]
> **Avoid the `--muted` naming collision**: in [`tokens.css`](tokens.css), `--muted` is **ink text** (`#71717A`), whereas `coss ui` expects `bg-muted` to be a **subtle surface** (`--surface-subtle`) and `text-muted-foreground` to be muted ink (`--muted`). Map Tailwind v4's `@theme inline` `--color-*` tokens directly to `tokens.css` variables instead of importing `@coss/style`'s default `:root` palette:

```css
@import "tailwindcss";
@import "./tokens.css";

@theme inline {
  --color-background: var(--bg);
  --color-foreground: var(--ink);
  --color-card: var(--surface);
  --color-card-foreground: var(--ink);
  --color-popover: var(--panel-strong);
  --color-popover-foreground: var(--ink);
  --color-primary: var(--ink);
  --color-primary-foreground: var(--bg);
  --color-secondary: var(--surface-subtle);
  --color-secondary-foreground: var(--ink);
  --color-muted: var(--surface-subtle);
  --color-muted-foreground: var(--muted);
  --color-accent: var(--surface-subtle);
  --color-accent-foreground: var(--ink);
  --color-destructive: var(--accent-rose-text);
  --color-destructive-foreground: var(--bg);
  --color-border: var(--line);
  --color-input: var(--line);
  --color-ring: var(--line-strong);
  --radius-sm: var(--radius-sm);
  --radius-md: var(--radius-md);
  --radius-lg: var(--radius-lg);
}
```

### Hairline Component Skinning Overrides

Swapping colors alone is not enough—adjust surface, weight, density, and shadows on every pulled `coss ui` component:

- **All overlays (`SelectPopup`, `PopoverPopup`, `DialogPopup`, `MenuPopup`)**: Replace `shadow-md` / `shadow-lg` with `shadow-none border border-[var(--line-strong)] bg-[var(--panel-strong)] backdrop-blur-md`; cap all text weights at `font-normal` (`400`) and `font-medium` (`500`) (strip `font-semibold` / `font-bold`).
- **`Select` & `Combobox`**: Match the trigger to `.ds-input` (`rounded-[var(--radius-sm)] border border-[var(--line)] bg-[color-mix(in_srgb,var(--surface-subtle)_58%,transparent)] text-[14px] max-sm:text-[16px] text-[var(--ink)]`, focus `border-[var(--ink)] outline-none ring-0`); render option hover/highlight with `bg-[var(--surface-subtle)] text-[var(--ink)]`, check/chevron icons in Lucide `14px` `strokeWidth={1.5}` (`text-[var(--muted)]`).
- **`Calendar` & `DatePicker` (`Popover` + `Calendar`)**:
  - Wrap `Calendar` inside a flat `Popover` (`p-3`, `border-[var(--line-strong)]`, `shadow-none`) triggered by a hairline button aligned to `.ds-input` (`justify-between`, Lucide `Calendar` `14px` `strokeWidth={1.5}`).
  - Set month caption to `13.5px font-medium text-[var(--ink)]`, weekday headers to `11.5px font-mono font-normal text-[var(--muted)]`, and day numbers to `font-mono tabular-nums font-normal`.
  - Style day states strictly with monochrome tokens: selected day `bg-[var(--ink)] text-[var(--bg)] font-medium`, today indicator `border border-[var(--line-strong)]` (no saturated dot), hover / range fill `bg-[var(--surface-subtle)] text-[var(--ink)]`, outside-month days `text-[var(--subtle)]`.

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
- **Reduced Motion**: Wrap React trees in `<MotionConfig reducedMotion="user">` and pair CSS transitions with `@media (prefers-reduced-motion: reduce)`. Strip translation, scale, and continuous/stroke-draw animations (set `transform: none; scale: none;`—avoid `scale: 1`, which Chromium still interpolates from `none`), while preserving gentle `120–160ms` in-place `color`, `opacity`, and `border-color` transitions so state changes remain legible.
- **Engineering Motion Guardrails**:
  1. **Interruptible overlay exit**: Never hide or unmount dialogs, drawers, or popovers with a bare fixed `setTimeout`; finish exits via `transitionend` (with a one-shot fallback), `motion/react` `AnimatePresence`, or delayed `visibility`, and cancel pending exits immediately on rapid re-open.
  2. **Modal focus & scroll-lock loop**: Record the trigger element before opening a modal, lock background scroll (`overflow: hidden` or native `<dialog>.showModal()` / Base UI), close on `Escape`, and restore scroll and focus to the trigger when closed.
  3. **SVG `<g transform>` isolation**: Never apply CSS `transform` keyframes directly to an SVG `<g>` that already carries a `transform` attribute (such as isometric `matrix(...)` groups); animate a wrapper or child element instead so CSS does not overwrite the SVG transform.
  4. **Pre-hide scroll reveals synchronously**: Elements revealed on scroll must start hidden (`opacity: 0`) via synchronous CSS or initial markup before first paint so already-visible content never flashes out and replays when scrolled into view.
- **Toast Notifications**: Use `sonner` ([github.com/emilkowalski/sonner](https://github.com/emilkowalski/sonner)).
  - **Hairline Toast Styling**: Configure `<Toaster>` toast surfaces with `background: var(--surface)`, `border: 1px solid var(--line-strong)`, `color: var(--ink)`, `border-radius: var(--radius-md)`, and `box-shadow: none`.
  - **Copy**: Keep messages to short confirmation phrases (e.g., `"已复制"`, `"已保存"`).
