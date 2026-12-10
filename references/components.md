# Canonical Hairline Components

Seven reusable UI blueprints synthesized from `vintlin.com`, `Brief`, and `vint-draw`. Import [`tokens.css`](tokens.css) before using these skeletons so every color, radius, and `400`/`500` weight resolves via design tokens.

---

## 1. Minimal TopBar & Floating Canvas Dock (Vint Sub-App Shell)

Tool and experiment sub-apps omit page-level `<footer>` by default—all family exits (`vintlin.com`, GitHub, theme toggle) live in either the **Minimal TopBar** (`focus` / `workspace` apps) or the **Floating Canvas Dock** (`canvas` apps). Only the main Blog (`vintlin.com`) keeps a copyright `<footer>`.

### 1a. Minimal TopBar (`focus` & `workspace` sub-apps)

- **Use when**: Every `focus` (`max-w-[42rem]`) or `workspace` (`max-w-[1080px]`) sub-app header. Keeps navigation flat by excluding search inputs, dropdown trees, or filter bars.
- **DOM structure**: `<header>` with `border-b` (`var(--line)`) wrapping a centered flex container aligned to the page tier (`max-w-[42rem]` for `focus`, `max-w-[1080px]` for `workspace`).
  - **Left**: Family breadcrumb **`vintlin.com / AppName`** — `vintlin.com` links back to `https://vintlin.com/`, `/` divider in `var(--subtle)`, and `AppName` (`15px` `weight-medium`) links to `./` (app home).
  - **Right**: Fixed trailing order **`[App-specific controls]` → `GitHub` icon button → `Theme toggle` icon button**. Both trailing icon buttons are `28×28px` (`h-7 w-7`) hairline buttons with `14–15px` / `strokeWidth={1.5}` icons.
- **States**: `vintlin.com` and trailing icon buttons shift from `var(--muted)` to `var(--ink)` (with `var(--line-strong)` border) on hover; theme button displays `Moon` (Light) or `Sun` (Dark) with explicit `aria-label`.

```tsx
<header className="border-b border-[var(--line)] bg-[var(--bg)]">
  {/* Match page tier: max-w-[42rem] for focus, max-w-[1080px] for workspace */}
  <div className="mx-auto flex max-w-[1080px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[14px]">
      <a
        href="https://vintlin.com/"
        className="text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
      >
        vintlin.com
      </a>
      <span aria-hidden="true" className="text-[var(--subtle)]">/</span>
      <a
        href="./"
        className="text-[15px] font-medium tracking-[-0.01em] text-[var(--ink)]"
      >
        AppName
      </a>
    </nav>

    <div className="flex items-center gap-2">
      {/* Optional app-specific controls precede GitHub & theme toggle */}
      <a
        href="https://github.com/VintLin/repo"
        target="_blank"
        rel="noreferrer"
        aria-label="GitHub 仓库"
        className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--line)] text-[var(--muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
      >
        <Github size={14} strokeWidth={1.5} />
      </a>
      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={theme === "dark" ? "切换到浅色主题" : "切换到深色主题"}
        className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--line)] text-[var(--muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
      >
        {theme === "dark" ? <Sun size={14} strokeWidth={1.5} /> : <Moon size={14} strokeWidth={1.5} />}
      </button>
    </div>
  </div>
</header>
```

### 1b. Floating Canvas Dock (`canvas` sub-apps)

- **Use when**: Full-viewport `100vw × 100dvh` physics or interactive graphic experiments (e.g., `CrispySquishy`) where a top bar would intrude on the canvas.
- **DOM structure**: Bottom-centered floating hairline capsule (`border border-[var(--line)] bg-[var(--panel-strong)] backdrop-blur-md`).
  - **Far left**: `vintlin.com` back button (`https://vintlin.com/`).
  - **Center**: App-specific canvas controls / mode toggles.
  - **Far right**: Same fixed trailing order as TopBar — **`GitHub` icon button → `Theme toggle` icon button** (`28×28px`, `14–15px` / `strokeWidth={1.5}`).

```tsx
<nav
  aria-label="Canvas controls"
  className="fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-[var(--radius-lg)] border border-[var(--line)] bg-[var(--panel-strong)] px-2.5 py-1.5 backdrop-blur-md"
>
  <a
    href="https://vintlin.com/"
    className="inline-flex h-7 items-center gap-1 rounded-[var(--radius-sm)] px-2 text-[12.5px] text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
  >
    ← <span>vintlin.com</span>
  </a>

  <span aria-hidden="true" className="h-4 w-px bg-[var(--line)]" />

  {/* App-specific canvas controls */}
  <div className="flex items-center gap-1.5">{canvasControls}</div>

  <span aria-hidden="true" className="h-4 w-px bg-[var(--line)]" />

  <div className="flex items-center gap-1.5">
    <a
      href="https://github.com/VintLin/repo"
      target="_blank"
      rel="noreferrer"
      aria-label="GitHub 仓库"
      className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--line)] text-[var(--muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
    >
      <Github size={14} strokeWidth={1.5} />
    </a>
    <button
      type="button"
      onClick={onToggleTheme}
      aria-label={theme === "dark" ? "切换到浅色主题" : "切换到深色主题"}
      className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--line)] text-[var(--muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
    >
      {theme === "dark" ? <Sun size={14} strokeWidth={1.5} /> : <Moon size={14} strokeWidth={1.5} />}
    </button>
  </div>
</nav>
```

---

## 2. Single-Card Hairline Form

- **Use when**: Structured multi-field forms, builders, or settings panels.
- **DOM structure**: One outer `<form className="ds-frame">`. The first row has no top border; every subsequent row uses `border-t border-[var(--line)] px-4 py-3.5 sm:px-5 sm:py-4`. Each row header pairs a `DM Mono` `12px` index (`01`, `02`, …) with a `13.5px` `weight-medium` label and an optional right-aligned `11px` status token (`未填`). Guidance lives inside `.ds-input` `placeholder`.
- **States**: Row index shifts from `var(--muted)` to `var(--ink)` when its corresponding field or linked blueprint region is focused.

```tsx
<form onSubmit={(e) => e.preventDefault()} className="ds-frame">
  <fieldset className="px-4 py-3.5 sm:px-5 sm:py-4">
    {/* Row 01: no top border */}
  </fieldset>

  {fields.map((f) => (
    <div key={f.key} className="border-t border-[var(--line)] px-4 py-3.5 sm:px-5 sm:py-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <label htmlFor={f.id} className="flex items-center gap-2 text-[13.5px] font-medium text-[var(--ink)]">
          <span className="ds-section-label text-[12px]" style={{ color: isFocused ? "var(--ink)" : "var(--muted)" }}>
            {f.number}
          </span>
          <span>{f.label}</span>
        </label>
        {isEmpty && <span className="ds-section-label text-[11px] text-[var(--subtle)]">未填</span>}
      </div>
      <input id={f.id} className="ds-input" placeholder={f.placeholder} value={value} onChange={onChange} />
    </div>
  ))}
</form>
```

---

## 3. Inline Segmented / Flow Choice

- **Use when**: Switching scenario archetypes, output formats, or short filter options inside a form row or section header.
- **DOM structure**: Flex-wrapped `<div className="flex flex-wrap gap-1.5">` containing `.ds-choice` `<label>` pills wrapping `<input type="radio" className="sr-only" />`.
- **States**: Default (`transparent` fill, `var(--line)` border, `var(--body)` `400`), Hover (`var(--line-strong)` border, `var(--ink)`), Selected (`var(--ink)` border, `var(--surface-subtle)` fill, `var(--ink)` `500`), Keyboard focus (`focus-visible` ring).

```tsx
<div className="flex flex-wrap gap-1.5">
  {options.map((opt) => {
    const selected = opt.id === currentId;
    return (
      <label key={opt.id} className="ds-choice" data-selected={selected}>
        <input
          type="radio"
          name="mode"
          value={opt.id}
          checked={selected}
          onChange={() => onSelect(opt.id)}
          className="sr-only"
        />
        <span>{opt.label}</span>
      </label>
    );
  })}
</div>
```

---

## 4. Action Bar & Mono Status

- **Use when**: Primary conversion / copy / export actions paired with secondary utilities under a preview panel or form.
- **DOM structure**: Full-width `.ds-btn-primary` (`height: 2.5rem`, `var(--ink)` background, `var(--bg)` text) stacked above a compact flex row of secondary `.ds-btn-ghost` controls (`data-variant="bordered"` for the main export action, plain text ghost for reset/clear) and a `ml-auto` `DM Mono` status cue (`仅存本地`). For tall mobile viewports, pair with a fixed bottom floating bar (`lg:hidden`).
- **States**: Primary button swaps icon + copy (`已复制`) for `2000ms` after click; ghost actions underline on hover.

```tsx
<div className="space-y-3">
  <button type="button" onClick={onPrimary} className="ds-btn-primary w-full">
    {copied ? "✓ 已复制" : "复制结果"}
  </button>
  <div className="flex flex-wrap items-center gap-1.5">
    <button type="button" onClick={onDownload} className="ds-btn-ghost" data-variant="bordered">
      下载 .md
    </button>
    <button type="button" onClick={onRestore} className="ds-btn-ghost">恢复示例</button>
    <button type="button" onClick={onClear} className="ds-btn-ghost">清空</button>
    <span className="ds-section-label ml-auto text-[11.5px]">仅存本地</span>
  </div>
</div>
```

---

## 5. Editorial Link & Marker Highlight

- **Use when**: Prose paragraphs, citations, and key thesis phrases in reading flows or subtle tool footers.
- **DOM structure**: Inline `<a className="ds-link">` (append `.ds-link-external` for outbound links to render the `10px` masked northeast arrow). For emphasized thesis phrases, wrap text in `<mark className="ds-marker" data-seed="7"><span className="ds-marker-text">…</span></mark>` where JS injects a two-pass cubic-Bezier `<svg className="ds-marker-svg">` on intersection.
- **States**: `.ds-link` darkens underline from `var(--line-strong)` to `currentColor` on hover; `.ds-marker` draws in `700ms ease-out` via `IntersectionObserver` and renders statically when `prefers-reduced-motion: reduce`.

```html
<p>
  基于 <a href="https://vintlin.com" target="_blank" rel="noreferrer" class="ds-link ds-link-external">vintlin.com</a>
  的<mark class="ds-marker" data-seed="11"><span class="ds-marker-text">极简细线网格</span></mark>构建。
</p>
```

---

## 6. Horizontal Hairline Project Rail

- **Use when**: Showcasing 3–6 sibling projects, templates, or artifacts inside an editorial stream without breaking vertical reading rhythm.
- **DOM structure**: Full-bleed section (`margin-inline: -1.75rem`) with a measure-aligned header (`.ds-section-label` + `←`/`→` mono step buttons + `All` link) and a snap-scrolling `<ul className="project-rail-track">` (`scroll-snap-type: x proximity`, `--rail-inset` aligning item 1 to `--measure`). Each sibling item has identical `5:4` `.ds-frame` canvas (`var(--hairline-plate)`) + title (`14px` `weight-medium` + `↗` on hover) + single-line `DM Mono` metadata.
- **States**: Boundary prev/next arrows disable (`opacity: 0.25`) at scroll ends; card hover lifts canvas `translateY(-2px)` and strengthens border to `var(--line-strong)`.

```html
<section class="project-rail-section">
  <div class="project-rail-header">
    <h2 class="ds-section-label">Selected Work</h2>
    <div class="flex items-center gap-3">
      <button type="button" class="ds-btn-ghost" data-rail-prev aria-label="Scroll left">←</button>
      <button type="button" class="ds-btn-ghost" data-rail-next aria-label="Scroll right">→</button>
      <a href="/projects" class="ds-link text-[12.5px]">All</a>
    </div>
  </div>
  <ul class="project-rail-track" role="list">
    <li class="w-[14.5rem] shrink-0 snap-start">
      <a href="/work/item" class="group flex flex-col gap-2.5 no-underline">
        <div class="ds-frame aspect-[5/4] bg-[var(--hairline-plate)] group-hover:-translate-y-0.5 group-hover:border-[var(--line-strong)]">
          <!-- Hairline SVG preview -->
        </div>
        <div class="flex flex-col gap-0.5 px-0.5">
          <span class="text-[14px] font-medium text-[var(--ink)]">Project Name <span class="opacity-0 group-hover:opacity-80">↗</span></span>
          <span class="ds-section-label text-[11.5px]">Web · 2026</span>
        </div>
      </a>
    </li>
  </ul>
</section>
```

---

## 7. Front-View 1px Hairline Interactive Figure

- **Use when**: Sticky right-hand live blueprint/preview in two-column tool workspaces (`Brief`, configurators, architecture mappers).
- **DOM structure**: Placed inside a `.ds-frame p-4 sm:p-5` panel with a single-line mono header (`Mode · N/Total` left, active tag or `点击图元定位` right). The figure itself is a transparent-canvas `<svg viewBox="0 0 420 300">` using `1px` strokes (`vectorEffect="non-scaling-stroke"`), dashed placeholders (`strokeDasharray="3 3"`) for unfilled slots, and `<g>` hit groups per semantic region.
- **States**: Inactive filled strokes use `var(--muted)` at `0.55` opacity; unfilled slots use `var(--line)` dashed; active/hovered/focused region transitions in `160ms ease` to `var(--ink)` (`opacity: 1`, `fillOpacity: 0.035–0.045`) and clicking scrolls/focuses the matching form input.

```tsx
<div className="ds-frame p-4 sm:p-5">
  <div className="mb-1 flex items-center justify-between gap-2">
    <span className="ds-section-label text-[11.5px]">{modeLabel} · {filled}/{total}</span>
    <span className="ds-section-label text-[11.5px]" style={{ color: activeRegion ? "var(--ink)" : "var(--subtle)" }}>
      {activeRegion ? regionTag : "点击图元定位"}
    </span>
  </div>

  <svg viewBox="0 0 420 300" role="img" aria-label={ariaLabel} onMouseLeave={onClearHover} className="mx-auto block aspect-[420/300] w-full max-w-[460px] select-none">
    <g
      onMouseEnter={() => onEnterRegion("shell")}
      onMouseLeave={() => onLeaveRegion("shell")}
      onClick={() => onSelectRegion("shell")}
      style={{ cursor: "pointer" }}
    >
      <rect
        x="44" y="34" width="332" height="198" rx="10"
        fill="var(--ink)" fillOpacity={activeRegion === "shell" ? 0.035 : 0}
        stroke={activeRegion === "shell" ? "var(--ink)" : "var(--muted)"}
        strokeOpacity={activeRegion === "shell" ? 1 : 0.55}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        style={{ transition: "stroke 160ms ease, fill-opacity 160ms ease, stroke-opacity 160ms ease" }}
      />
    </g>
  </svg>
</div>
```
