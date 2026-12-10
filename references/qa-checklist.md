# Pre-Delivery UI QA Checklist

Every interface must pass all 8 binary checks before release.

- [ ] **1. 2-weight cap (`400` / `500` only)**: Grep CSS/TSX/Astro sources for `font-weight` and Tailwind `font-semibold`/`font-bold`/`font-extrabold`; only `400` and `500` exist (`DM Mono` strictly `400`).
- [ ] **2. Zero nested cards**: Multi-field forms and control groups use a single outer `.ds-frame` with `1px` `border-t` / `.ds-divider` separators—zero card-inside-card wrappers.
- [ ] **3. Fill/stroke mutual exclusion & sibling symmetry**: Every card or badge has either a borderless tinted fill or a neutral `--surface` with `1px` hairline border, and all sibling cards share identical slot height and alignment.
- [ ] **4. Light-first & dual-theme legibility**: `:root` defaults to Light (`#FFFFFF`), `html.dark` / `[data-theme="dark"]` renders Dark (`#050505` / `#111113`), the inline `<head>` script prevents FOUC, and all text/inputs/SVG strokes pass contrast in both themes.
- [ ] **5. Transparent hairline figures**: Interactive diagrams and card previews render on transparent or `--hairline-plate` surfaces with `1px` strokes (`non-scaling-stroke`) and subtle opacity highlights—zero heavy gray slabs.
- [ ] **6. Noise-free copy**: Zero decorative English prefixes above Chinese labels and zero redundant helper paragraphs beneath inputs; field guidance lives cleanly inside `placeholder`.
- [ ] **7. Reduced-motion degradation**: Transitions, `.ds-marker` draw animations, and `.progressive-blur-bottom` obey `@media (prefers-reduced-motion: reduce)` without breaking layout or legibility.
- [ ] **8. Mobile ergonomics**: Workspaces collapse cleanly to one column below `1024px`, `html` prevents horizontal overflow (`overflow-x: hidden`), interactive controls stay comfortably tappable, and long forms expose a sticky mobile primary bar.
