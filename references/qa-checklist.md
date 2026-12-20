# Pre-Delivery UI QA Checklist

Every interface must pass all 10 binary checks before release.

- [ ] **1. 2-weight cap (`400` / `500` only)**: Grep CSS/TSX/Astro sources for `font-weight` and Tailwind `font-semibold`/`font-bold`/`font-extrabold`; only `400` and `500` exist (`DM Mono` strictly `400`).
- [ ] **2. Zero nested cards**: Multi-field forms and control groups use a single outer `.ds-frame` with `1px` `border-t` / `.ds-divider` separators—zero card-inside-card wrappers.
- [ ] **3. Fill/stroke mutual exclusion & sibling symmetry**: Every card or badge has either a borderless tinted fill or a neutral `--surface` with `1px` hairline border, and all sibling cards share identical slot height and alignment.
- [ ] **4. Light-first & dual-theme legibility**: `:root` defaults to Light (`#FFFFFF`), `html.dark` / `[data-theme="dark"]` renders Dark (`#050505` / `#111113`), the inline `<head>` script prevents FOUC, and all text/inputs/SVG strokes pass contrast in both themes.
- [ ] **5. Transparent hairline figures**: Interactive diagrams and card previews render on transparent or `--hairline-plate` surfaces with `1px` strokes (`non-scaling-stroke`) and subtle opacity highlights—zero heavy gray slabs.
- [ ] **6. Noise-free copy**: Zero decorative English prefixes above Chinese labels, zero redundant helper paragraphs beneath inputs (field guidance lives inside `placeholder`), and zero engineering jargon (`AES-256-GCM`, internal filenames, raw JSON keys) exposed in user-facing copy.
- [ ] **7. Reduced-motion degradation**: Transitions, `.ds-marker` draw animations, and `.progressive-blur-bottom` obey `@media (prefers-reduced-motion: reduce)` without breaking layout or legibility.
- [ ] **8. Mobile ergonomics**: Workspaces collapse cleanly to one column below `1024px`, `html` prevents horizontal overflow (`overflow-x: hidden`), interactive controls stay comfortably tappable, and long forms expose a sticky mobile primary bar.
- [ ] **9. Hairline icon consistency (no UI emojis)**: UI icons use `lucide-react` at `strokeWidth={1.5}` (`1.6` for `14–16px`) or `morphicons` for binary toggles, inheriting `currentColor` (`--muted` resting, `--ink` active), with zero Unicode emojis in UI chrome.
- [ ] **10. Accessible interactive overlays & toasts**: Dialogs, drawers, menus, selects, tooltips, popovers, tabs, and switches use `coss ui` / `@base-ui/react` skinned to `--surface` / `1px var(--line)` (`400`/`500` weights); `sonner` toasts use `--surface`, `1px solid var(--line-strong)`, and zero heavy shadows.
- [ ] **11. Astro dynamic DOM style scope & zero-flash auth**: CSS rules targeting client-injected DOM (`innerHTML`) must live in global CSS or `<style is:global>` (verified unscoped in built CSS); encrypted static portals must detect saved local auth in an inline `<head>` pre-paint script (`.has-saved-auth`) so returning users never see a password-gate flash.
