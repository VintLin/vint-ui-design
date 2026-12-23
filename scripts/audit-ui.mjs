#!/usr/bin/env node
/**
 * vint-ui-design — Zero-dependency UI audit CLI (Node 22+ ESM).
 * Default mode runs offline static source checks; pass --url <http://...>
 * for optional headless Chrome/Edge Light/Dark + Desktop/Mobile runtime checks.
 */

import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HELP = `Usage: node scripts/audit-ui.mjs [path ...] [options]

Default (offline static scan, zero dependencies):
  Checks .css/.scss/.tsx/.jsx/.ts/.js/.html/.astro for vint-ui-design violations:
  weight > 500, transition: all, UI emojis, hardcoded hex outside token blocks,
  non-hairline icon strokeWidth (>= 2), bare React <select>/<input type="date">,
  and Astro innerHTML with scoped <style>.
  Exempt an intentional line with a "vint-audit-ignore" comment.

Optional runtime audit (--url <http://...> with local Chrome/Chromium/Edge):
  Evaluates Light + Dark across Desktop (1440x900) and Mobile (390x844) plus
  prefers-reduced-motion: reduce for computed font weights, alpha-composited
  contrast, card-in-card nesting (allowing single .ds-frame & project rails),
  horizontal overflow, hover-only controls, unfocusable clickables, and <16px inputs.

Options:
  --url <url>    Run optional headless browser audit against a live URL
  --shot <dir>   Save 4 PNG screenshots (light/dark x desktop/mobile); requires --url
  --json         Emit machine-readable JSON report
  -h, --help     Show this help message

Exit codes: 0 when 0 errors (warnings/skipped runtime do not fail), 1 otherwise.`;

const SCAN_EXTS = new Set([".css", ".scss", ".tsx", ".jsx", ".ts", ".js", ".html", ".astro"]);
const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", ".next", ".astro", "coverage", ".turbo", ".cache"]);
const RULES = {
  weightCss: /\bfont-weight\s*:\s*(600|700|800|900|bold|bolder)\b/i,
  weightTw: /\b(?:[a-z0-9-[\]]+:)*font-(?:semibold|bold|extrabold|black)\b/,
  weightJsx: /\bfontWeight\s*:\s*["']?(600|700|800|900|bold|bolder)["']?\b/i,
  transAllCss: /\btransition(?:-property)?\s*:\s*[^;{}]*\ball\b/i,
  transAllTw: /\b(?:[a-z0-9-[\]]+:)*transition-all\b/,
  emoji: /[\u{1F300}-\u{1FAFF}\u{26A0}\u{26A1}\u{2699}\u{2600}\u{2601}\u{2705}\u{274C}\u{2728}\u{2757}\u{2753}]/u,
  hexCss: /(?:^|[{;\s])(?:color|background(?:-color)?|border(?:-(?:top|right|bottom|left))?(?:-color)?|outline(?:-color)?|fill|stroke)\s*:\s*[^;{}]*#([0-9a-fA-F]{3,8})\b/i,
  hexTw: /\b(?:[a-z0-9-[\]]+:)*(?:bg|text|border|fill|stroke|outline|ring)-\[#([0-9a-fA-F]{3,8})\]/,
  hexJsx: /\b(?:color|backgroundColor|borderColor|fill|stroke)\s*:\s*["']#([0-9a-fA-F]{3,8})["']/,
  strokeWidth: /\b(?:strokeWidth|stroke-width)\s*(?:=\s*\{?\s*["']?|:\s*)(\d+(?:\.\d+)?)\s*["']?\}?/g,
  nativeSelect: /<select\b/i,
  nativeDateInput: /<input\b[^>]*\btype\s*=\s*["'](?:date|datetime-local|month|time|week)["']/i,
  tokenFile: /(?:^|[\\/])(?:design-)?tokens\.(?:css|scss|json)$/i,
  tokenBlock: /(?:^|,)\s*(?::root(?:\[data-theme=["'](?:light|dark)["']\])?|html\.dark|\[data-theme=["'](?:light|dark)["']\]|@theme)\b/,
};

export function parseArgs(argv) {
  const opts = { paths: [], url: null, shot: null, json: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") opts.help = true;
    else if (arg === "--json") opts.json = true;
    else if (arg === "--url" || arg.startsWith("--url=")) {
      const val = arg.includes("=") ? arg.slice(6) : argv[++i];
      if (!val || !/^(?:https?|data):/i.test(val)) throw new Error(`Invalid --url value: ${val || "(missing)"}`);
      opts.url = val;
    } else if (arg === "--shot" || arg.startsWith("--shot=")) {
      const val = arg.includes("=") ? arg.slice(7) : argv[++i];
      if (!val || val.startsWith("-")) throw new Error(`Invalid --shot directory: ${val || "(missing)"}`);
      opts.shot = val;
    } else if (arg.startsWith("-")) throw new Error(`Unknown option: ${arg}`);
    else opts.paths.push(arg);
  }
  if (opts.shot && !opts.url) throw new Error("--shot requires --url <http://...>");
  return opts;
}

function collectFiles(inputs) {
  const out = [];
  const walk = (target) => {
    const abs = resolve(target);
    if (!existsSync(abs)) throw new Error(`Path not found: ${target}`);
    const st = statSync(abs);
    if (st.isFile()) { if (SCAN_EXTS.has(extname(abs).toLowerCase())) out.push(abs); return; }
    if (!st.isDirectory()) return;
    for (const e of readdirSync(abs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (e.isDirectory() && !SKIP_DIRS.has(e.name)) walk(join(abs, e.name));
      else if (e.isFile() && SCAN_EXTS.has(extname(e.name).toLowerCase())) out.push(join(abs, e.name));
    }
  };
  for (const input of inputs) walk(input);
  return [...new Set(out)];
}

export function auditSourceText(content, filePath = "input.tsx") {
  const findings = [];
  const ext = extname(filePath).toLowerCase();
  const isTokenFile = RULES.tokenFile.test(filePath);
  const lines = content.split(/\r?\n/);
  let inBlock = false, inHtml = false, tokenDepth = 0, pendingToken = false;
  const push = (rule, severity, line, detail) => findings.push({ rule, severity, file: filePath, line, detail });

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i], lineNo = i + 1;
    if (/vint-audit-ignore/.test(raw)) continue;
    let code = "";
    for (let j = 0; j < raw.length;) {
      if (inBlock) { const e = raw.indexOf("*/", j); if (e < 0) break; inBlock = false; j = e + 2; continue; }
      if (inHtml) { const e = raw.indexOf("-->", j); if (e < 0) break; inHtml = false; j = e + 3; continue; }
      if (raw.startsWith("/*", j)) { inBlock = true; j += 2; continue; }
      if ((ext === ".html" || ext === ".astro") && raw.startsWith("<!--", j)) { inHtml = true; j += 4; continue; }
      if (raw.startsWith("//", j) && (j === 0 || raw[j - 1] !== ":")) break;
      code += raw[j++];
    }
    const trimmed = code.trim();
    if (!trimmed) continue;

    if (ext === ".css" || ext === ".scss" || ext === ".html" || ext === ".astro") {
      if (RULES.tokenBlock.test(trimmed)) pendingToken = true;
      const opens = (trimmed.match(/\{/g) || []).length;
      const closes = (trimmed.match(/\}/g) || []).length;
      if (pendingToken && opens > 0) { tokenDepth += opens; pendingToken = false; }
      else if (tokenDepth > 0) tokenDepth += opens;
      if (tokenDepth > 0) tokenDepth = Math.max(0, tokenDepth - closes);
      if (closes > 0 && tokenDepth === 0) pendingToken = false;
    }

    const wm = code.match(RULES.weightCss) || code.match(RULES.weightTw) || code.match(RULES.weightJsx);
    if (wm) push("weight-cap", "error", lineNo, `Disallowed bold weight "${wm[0].trim()}" (max 500)`);
    const tm = code.match(RULES.transAllCss) || code.match(RULES.transAllTw);
    if (tm) push("transition-all", "error", lineNo, `Avoid "${tm[0].trim()}"; animate explicit properties only`);
    const em = code.match(RULES.emoji);
    if (em) push("ui-emoji", "error", lineNo, `UI emoji "${em[0]}" found; use lucide-react or morphicons`);

    const exemptHex = isTokenFile || tokenDepth > 0 || /^\s*--[\w-]+\s*:/.test(code)
      || /<meta\b[^>]*theme-color|data:image\/svg\+xml/i.test(code);
    if (!exemptHex) {
      const hm = code.match(RULES.hexCss) || code.match(RULES.hexTw) || code.match(RULES.hexJsx);
      if (hm) push("hardcoded-hex", "error", lineNo, `Hardcoded color "#${hm[1]}" bypasses var(--*) tokens`);
    }
    for (const sm of code.matchAll(RULES.strokeWidth)) {
      const val = Number(sm[1]);
      if (Number.isFinite(val) && val >= 2) push("icon-stroke-width", "error", lineNo, `strokeWidth=${val} exceeds hairline range (1.5 / 1.6)`);
    }
    if (ext === ".tsx" || ext === ".jsx") {
      if (RULES.nativeSelect.test(code)) {
        push("native-complex-control", "warning", lineNo, "Raw <select> in React; use coss ui Select/Combobox skinned via @theme inline");
      } else if (RULES.nativeDateInput.test(code)) {
        push("native-complex-control", "warning", lineNo, "Raw date/time <input> in React; use coss ui Popover + Calendar");
      }
    }
  }

  if (ext === ".astro" && /(?:\.innerHTML\b|insertAdjacentHTML\s*\()/.test(content)) {
    const m = content.match(/<style\b(?![^>]*\bis:global\b)[^>]*>/i);
    if (m) {
      const lineNo = content.slice(0, m.index).split(/\r?\n/).length;
      push("astro-dynamic-global", "warning", lineNo, "Dynamic innerHTML paired with scoped <style>; use <style is:global> or global CSS");
    }
  }
  return findings;
}

export function auditPaths(paths) {
  const files = collectFiles(paths);
  const findings = files.flatMap((file) => auditSourceText(readFileSync(file, "utf8"), file));
  return { filesScanned: files.length, findings };
}

export function findChrome(envPath = process.env.CHROME_PATH) {
  if (envPath !== undefined) return envPath && existsSync(envPath) ? envPath : null;
  const candidates = {
    darwin: [
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Chromium.app/Contents/MacOS/Chromium",
      "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    ],
    win32: [
      `${process.env.PROGRAMFILES}\\Google\\Chrome\\Application\\chrome.exe`,
      `${process.env["PROGRAMFILES(X86)"]}\\Google\\Chrome\\Application\\chrome.exe`,
      `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
      `${process.env.PROGRAMFILES}\\Microsoft\\Edge\\Application\\msedge.exe`,
    ],
  }[process.platform] || [];
  for (const p of candidates) if (p && existsSync(p)) return p;
  for (const bin of ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge"]) {
    const r = spawnSync(process.platform === "win32" ? "where.exe" : "which", [bin], { encoding: "utf8" });
    if (r.status === 0 && r.stdout.trim()) return r.stdout.trim().split(/\r?\n/)[0];
  }
  return null;
}

function createCdpClient(wsUrl) {
  return new Promise((resolveClient, rejectClient) => {
    const ws = new WebSocket(wsUrl);
    let nextId = 1;
    const pending = new Map(), waiters = new Map();
    const failAll = (err) => { for (const [, e] of pending) { clearTimeout(e.timer); e.reject(err); } pending.clear(); };
    ws.addEventListener("open", () => resolveClient({
      send(method, params = {}, sessionId) {
        const id = nextId++;
        return new Promise((res, rej) => {
          const timer = setTimeout(() => { pending.delete(id); rej(new Error(`CDP timeout: ${method}`)); }, 20000);
          pending.set(id, { resolve: res, reject: rej, timer });
          ws.send(JSON.stringify(sessionId ? { id, method, params, sessionId } : { id, method, params }));
        });
      },
      waitForEvent(method, sessionId, ms = 15000) {
        return new Promise((res, rej) => {
          const key = `${sessionId || ""}:${method}`;
          const timer = setTimeout(() => { waiters.delete(key); rej(new Error(`CDP event timeout: ${method}`)); }, ms);
          waiters.set(key, (p) => { clearTimeout(timer); waiters.delete(key); res(p); });
        });
      },
      close() { try { ws.close(); } catch {} },
    }));
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && pending.has(msg.id)) {
        const e = pending.get(msg.id); pending.delete(msg.id); clearTimeout(e.timer);
        msg.error ? e.reject(new Error(msg.error.message)) : e.resolve(msg.result);
      } else if (msg.method) waiters.get(`${msg.sessionId || ""}:${msg.method}`)?.(msg.params);
    });
    ws.addEventListener("error", () => { const err = new Error("CDP WebSocket error"); failAll(err); rejectClient(err); });
    ws.addEventListener("close", () => failAll(new Error("CDP WebSocket closed")));
  });
}

async function launchBrowser(chromePath) {
  const profile = mkdtempSync(join(tmpdir(), "vint-ui-audit-"));
  const proc = spawn(chromePath, [
    "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`,
    "--no-first-run", "--no-default-browser-check", "--use-mock-keychain", "--password-store=basic",
    "--hide-scrollbars", "--mute-audio", "--disable-extensions", "about:blank",
  ], { stdio: ["ignore", "ignore", "pipe"] });
  const portFile = join(profile, "DevToolsActivePort");
  const wsUrl = await new Promise((res, rej) => {
    let stderr = "";
    const timer = setTimeout(() => done(new Error("Browser launch timeout")), 25000);
    const poll = setInterval(() => {
      if (!existsSync(portFile)) return;
      const [port, path] = readFileSync(portFile, "utf8").split("\n").map((s) => s.trim());
      if (/^\d+$/.test(port) && path?.startsWith("/devtools/browser/")) done(null, `ws://127.0.0.1:${port}${path}`);
    }, 40);
    const onData = (d) => { stderr += d; const m = stderr.match(/DevTools listening on (ws:\/\/\S+)/); if (m) done(null, m[1]); };
    const onError = (e) => done(e);
    const onExit = () => done(new Error(`Browser exited early: ${stderr.slice(0, 160)}`));
    function done(err, url) {
      clearTimeout(timer); clearInterval(poll);
      proc.stderr.off("data", onData); proc.off("error", onError); proc.off("exit", onExit);
      err ? rej(err) : res(url);
    }
    proc.stderr.on("data", onData); proc.once("error", onError); proc.once("exit", onExit);
  });
  const onProcessExit = () => {
    try { proc.kill("SIGKILL"); } catch {}
    try { rmSync(profile, { recursive: true, force: true }); } catch {}
  };
  process.once("exit", onProcessExit);
  const cleanup = async (cdp) => {
    process.off("exit", onProcessExit);
    try { if (cdp) await Promise.race([cdp.send("Browser.close"), new Promise((r) => setTimeout(r, 1500))]); } catch {}
    try { cdp?.close(); } catch {}
    if (proc.exitCode === null && proc.signalCode === null) {
      await new Promise((r) => {
        const t = setTimeout(() => { try { proc.kill("SIGKILL"); } catch {} r(); }, 1500);
        proc.once("close", () => { clearTimeout(t); r(); });
        try { proc.kill("SIGTERM"); } catch { clearTimeout(t); r(); }
      });
    }
    if (process.platform !== "win32") {
      const ps = spawnSync("ps", ["-axww", "-o", "pid=,command="], { encoding: "utf8", timeout: 5000 });
      for (const line of (ps.stdout || "").split("\n")) {
        if (!line.includes(basename(profile))) continue;
        const pid = Number(line.trim().split(/\s+/)[0]);
        if (pid && pid !== process.pid) { try { process.kill(pid, "SIGKILL"); } catch {} }
      }
    }
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 80 }); } catch {}
  };
  return { wsUrl, cleanup };
}

function evaluatePageChecks(isMobile, checkReducedMotion) {
  const issues = [];
  const add = (rule, severity, detail) => issues.push({ rule, severity, detail });
  const css = (el, p) => getComputedStyle(el, p);
  const shown = (el) => { const r = el.getBoundingClientRect(), s = css(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
  const labelOf = (el) => {
    const cls = typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "";
    const txt = (el.innerText || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 24);
    return `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${cls}${txt ? ` "${txt}"` : ""}`;
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const rgba = (v) => {
    if (!ctx || !v) return { r: 0, g: 0, b: 0, a: 0 };
    ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = "rgba(0,0,0,0)"; ctx.fillStyle = v; ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return { r, g, b, a: a / 255 };
  };
  const over = (t, b) => ({ r: t.r * t.a + b.r * (1 - t.a), g: t.g * t.a + b.g * (1 - t.a), b: t.b * t.a + b.b * (1 - t.a), a: 1 });
  const lum = ({ r, g, b }) => { const c = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b); };
  const contrastRatio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const effOpacity = (el) => { let a = 1; for (let n = el; n; n = n.parentElement) a *= parseFloat(css(n).opacity); return a; };
  const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
  const textRect = (el) => {
    for (const n of el.childNodes) {
      if (n.nodeType !== 3 || !n.textContent.trim()) continue;
      const rg = document.createRange();
      rg.setStart(n, n.textContent.search(/\S/)); rg.setEnd(n, n.textContent.trimEnd().length);
      const rect = [...rg.getClientRects()].find((r) => r.width > 0 && r.height > 0);
      if (rect) return rect;
    }
    return null;
  };
  const resolveBg = (el, r) => {
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let stack = [];
    if (cx >= 0 && cx < innerWidth && cy >= 0 && cy < innerHeight) {
      const hit = document.elementsFromPoint(cx, cy), idx = hit.indexOf(el);
      if (idx < 0) return null;
      stack = hit.slice(idx);
    } else for (let n = el; n; n = n.parentElement) stack.push(n);
    const layers = [];
    for (const n of stack) {
      const s = css(n);
      if (effOpacity(n) <= 0.05) continue;
      if (n.matches("img,video,canvas,picture,iframe") || s.backgroundImage !== "none") return null;
      const c = rgba(s.backgroundColor);
      if (c.a > 0) { layers.push(c); if (c.a >= 0.99) break; }
    }
    return layers.reverse().reduce((base, c) => over(c, base), { r: 255, g: 255, b: 255, a: 1 });
  };

  const all = [document.body, ...document.body.querySelectorAll("*")]
    .filter((el) => !el.closest("svg,script,style,noscript,template,head,[aria-hidden='true']"));

  if (checkReducedMotion) {
    for (const el of all) {
      if (!shown(el) || effOpacity(el) <= 0.05) continue;
      const s = css(el), props = s.transitionProperty.split(",").map((p) => p.trim());
      const durs = s.transitionDuration.split(",").map((d) => parseFloat(d) || 0);
      if (props.some((p, idx) => (p === "transform" || p === "all") && durs[idx % durs.length] > 0.01)) {
        add("runtime-reduced-motion", "error", `${labelOf(el)} keeps transform transition under prefers-reduced-motion: reduce`);
      }
      for (const anim of el.getAnimations?.() || []) {
        if (anim.playState === "running" && (anim.effect?.getKeyframes?.() || []).some((k) => k.transform && k.transform !== "none")) {
          add("runtime-reduced-motion", "error", `${labelOf(el)} runs transform animation under prefers-reduced-motion: reduce`);
        }
      }
    }
    return issues.slice(0, 12);
  }

  if (document.documentElement.scrollWidth > window.innerWidth + 1) {
    add("runtime-overflow-x", "error", `scrollWidth ${document.documentElement.scrollWidth}px > innerWidth ${window.innerWidth}px`);
  }

  const nonText = new Set(["hidden", "checkbox", "radio", "range", "color", "file", "button", "submit", "reset", "image"]);
  const isTextCtrl = (el) => el.matches("textarea,select") || (el.tagName === "INPUT" && !nonText.has(el.type));
  for (const el of all) {
    const ctrl = isTextCtrl(el);
    if ((!ctrl && ownText(el).length < 1) || !shown(el) || el.matches(":disabled") || el.closest("[disabled],[aria-disabled='true'],option")) continue;
    const alpha = effOpacity(el);
    if (alpha <= 0.05) continue;
    const s = css(el), weight = parseInt(s.fontWeight, 10), size = parseFloat(s.fontSize);
    if (weight > 500) add("runtime-weight-cap", "error", `${labelOf(el)} computed font-weight ${weight} (> 500)`);
    else if (/dm\s*mono/i.test(s.fontFamily.split(",")[0]) && weight !== 400) add("runtime-weight-cap", "error", `${labelOf(el)} DM Mono weight ${weight} (must be 400)`);
    if (isMobile && ctrl && size > 0 && size < 16) add("runtime-mobile-input-zoom", "error", `${labelOf(el)} font-size ${size}px (< 16px triggers iOS zoom)`);

    const sample = textRect(el) || (ctrl ? el.getBoundingClientRect() : null);
    if (!sample) continue;
    let inkStyle = s, hasSample = !ctrl;
    if (ctrl) {
      const val = el.tagName === "SELECT" ? [...el.selectedOptions].map((o) => o.text).join("") : el.value;
      if (val.length > 0) hasSample = true;
      else if (el.placeholder?.trim() && el.matches(":placeholder-shown")) { inkStyle = css(el, "::placeholder"); hasSample = true; }
    }
    if (!hasSample) continue;
    const bg = resolveBg(el, sample), fg = rgba(inkStyle.color);
    if (bg && fg.a > 0) {
      const ratio = contrastRatio(over({ ...fg, a: fg.a * alpha * (inkStyle === s ? 1 : parseFloat(inkStyle.opacity)) }, bg), bg);
      const isPlaceholder = inkStyle !== s, isProse = !ctrl && !isPlaceholder && (el.tagName === "P" || ownText(el).length >= 30);
      const floor = isPlaceholder ? 2.0 : isProse ? 4.5 : size >= 24 ? 2.5 : 3.0;
      if (ratio < floor) add("runtime-contrast", "error", `${labelOf(el)} contrast ${ratio.toFixed(2)}:1 (< ${floor}:1)`);
    }
  }

  // Strictly card-inside-card nesting (explicitly exempts sibling .ds-frame & .project-rail)
  const exemptSel = "input,textarea,select,label,button,[role='button'],a,table,[role='grid'],dialog,[role='dialog'],[role='alertdialog'],[role='menu'],[role='listbox'],[role='tooltip'],.ds-choice,.ds-input,.ds-btn-primary,.ds-btn-ghost";
  const isFramed = (el, minW, minH) => {
    if (el === document.body || el.matches(exemptSel) || !shown(el) || effOpacity(el) <= 0.05) return false;
    if (el.matches(".project-rail-section,.project-rail-track") || el.closest(".project-rail-track")) return false;
    const r = el.getBoundingClientRect(), s = css(el);
    if (r.width < minW || r.height < minH || /absolute|fixed/.test(s.position)) return false;
    if (el.classList.contains("ds-frame")) return true;
    return ["Top", "Right", "Bottom", "Left"].every((k) => parseFloat(s["border" + k + "Width"]) >= 0.5 && !/none|hidden/.test(s["border" + k + "Style"]) && rgba(s["border" + k + "Color"]).a >= 0.06);
  };
  const outerCards = new Set(all.filter((el) => isFramed(el, 100, 44)));
  for (const el of all) {
    if (!isFramed(el, 60, 32)) continue;
    for (let p = el.parentElement; p; p = p.parentElement) {
      if (outerCards.has(p)) { add("runtime-nested-cards", "error", `${labelOf(el)} nested inside ${labelOf(p)} (use 1px .ds-divider)`); break; }
    }
  }

  const nativeFocus = "a[href],button,input,select,textarea,summary,label,[contenteditable='true']";
  for (const el of document.querySelectorAll("div,span")) {
    const explicit = el.matches("[onclick],[role='button']") || typeof el.onclick === "function";
    if (!explicit && (el.childElementCount || !el.textContent.trim() || css(el).cursor !== "pointer")) continue;
    if (el.tabIndex >= 0 || el.closest(nativeFocus + ",[inert],[aria-disabled='true']") || el.querySelector(nativeFocus) || !shown(el) || effOpacity(el) <= 0.05) continue;
    if (!explicit && (el.offsetWidth > 240 || el.offsetHeight > 80)) continue;
    add("runtime-unfocusable-clickable", "error", `${labelOf(el)} is clickable but not keyboard-focusable`);
  }

  if (isMobile) {
    const hiddenCtrls = [...document.querySelectorAll("button,a[href],input,[role='button'],[onclick]")].filter((el) => !el.matches(":disabled") && (!shown(el) || effOpacity(el) <= 0.05));
    const seen = new Set();
    const scanRules = (rules) => {
      for (const rule of rules) {
        if (rule instanceof CSSMediaRule && !matchMedia(rule.conditionText).matches) continue;
        if (rule instanceof CSSGroupingRule) { scanRules(rule.cssRules); continue; }
        if (!rule.selectorText?.includes(":hover") || !rule.style || !(rule.style.opacity || rule.style.visibility || rule.style.display)) continue;
        for (const part of rule.selectorText.split(",")) {
          if (!part.includes(":hover") || /:not\(|:has\(/.test(part)) continue;
          const probe = part.replaceAll(":hover", ":is(*)");
          for (const el of hiddenCtrls) {
            if (seen.has(el)) continue;
            let matched; try { matched = el.closest(probe); } catch { continue; }
            if (!matched) continue;
            const b = css(matched), st = rule.style;
            if ((b.opacity === "0" && Number(st.opacity) > 0) || (b.visibility === "hidden" && st.visibility === "visible") || (b.display === "none" && st.display && st.display !== "none")) {
              seen.add(el);
              add("runtime-hover-only", "error", `${labelOf(el)} only reveals on :hover (${part.trim()})`);
            }
          }
        }
      }
    };
    if (hiddenCtrls.length) for (const sheet of document.styleSheets) { if (!sheet.disabled) try { scanRules(sheet.cssRules); } catch {} }
  }
  return issues.slice(0, 30);
}

export async function runRuntimeAudit(url, { chromePath = findChrome(), shotDir = null } = {}) {
  if (!chromePath) return { status: "skipped", reason: "Chrome/Chromium/Edge not found (visual runtime check not run)", findings: [], shots: [] };
  if (typeof WebSocket !== "function") return { status: "skipped", reason: "Node 22+ WebSocket unavailable (visual runtime check not run)", findings: [], shots: [] };

  const browser = await launchBrowser(chromePath);
  let cdp = null;
  try {
    cdp = await createCdpClient(browser.wsUrl);
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    await cdp.send("Page.enable", {}, sessionId);
    const loaded = cdp.waitForEvent("Page.loadEventFired", sessionId);
    loaded.catch(() => {});
    const nav = await cdp.send("Page.navigate", { url }, sessionId);
    if (nav?.errorText) throw new Error(`Navigation failed for ${url}: ${nav.errorText}`);
    await loaded;
    await cdp.send("Runtime.evaluate", { expression: "Promise.race([document.fonts?.ready || Promise.resolve(), new Promise(r => setTimeout(r, 800))])", awaitPromise: true }, sessionId);

    const outDir = shotDir ? resolve(shotDir) : null;
    if (outDir) mkdirSync(outDir, { recursive: true });

    const states = [
      { theme: "light", name: "desktop", w: 1440, h: 900, mobile: false, rm: false },
      { theme: "dark", name: "desktop", w: 1440, h: 900, mobile: false, rm: false },
      { theme: "light", name: "mobile", w: 390, h: 844, mobile: true, rm: false },
      { theme: "dark", name: "mobile", w: 390, h: 844, mobile: true, rm: false },
      { theme: "light", name: "reduced-motion", w: 1440, h: 900, mobile: false, rm: true },
    ];
    const findings = [];
    const shots = [];
    for (const s of states) {
      await cdp.send("Emulation.setDeviceMetricsOverride", { width: s.w, height: s.h, deviceScaleFactor: s.mobile ? 2 : 1, mobile: s.mobile }, sessionId);
      await cdp.send("Emulation.setEmulatedMedia", {
        features: [{ name: "prefers-color-scheme", value: s.theme }, { name: "prefers-reduced-motion", value: s.rm ? "reduce" : "no-preference" }],
      }, sessionId);
      await cdp.send("Runtime.evaluate", {
        expression: `(() => { document.documentElement.classList.toggle("dark", ${s.theme === "dark"}); document.documentElement.dataset.theme = ${JSON.stringify(s.theme)}; return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); })()`,
        awaitPromise: true,
      }, sessionId);
      const { result } = await cdp.send("Runtime.evaluate", { expression: `(${evaluatePageChecks.toString()})(${s.mobile}, ${s.rm})`, returnByValue: true }, sessionId);
      for (const item of result?.value || []) findings.push({ ...item, context: s.rm ? "reduced-motion/desktop" : `${s.theme}/${s.name}` });
      if (outDir && !s.rm) {
        const { data } = await cdp.send("Page.captureScreenshot", { format: "png" }, sessionId);
        const filePath = join(outDir, `${s.theme}-${s.name}.png`);
        writeFileSync(filePath, Buffer.from(data, "base64"));
        shots.push(filePath);
      }
    }
    return { status: "ran", url, browser: basename(chromePath), findings, shots };
  } finally {
    await browser.cleanup(cdp);
  }
}

export async function runAudit(argv = process.argv.slice(2)) {
  const opts = parseArgs(argv);
  if (opts.help) return { exitCode: 0, output: HELP + "\n" };
  if (!opts.paths.length && !opts.url) return { exitCode: 1, output: "Error: provide at least one path or --url <http://...>.\n\n" + HELP + "\n" };

  const staticResult = opts.paths.length ? auditPaths(opts.paths) : { filesScanned: 0, findings: [] };
  const runtimeResult = opts.url
    ? await runRuntimeAudit(opts.url, { shotDir: opts.shot })
    : { status: "skipped", reason: "no --url provided (visual runtime check not run)", findings: [], shots: [] };

  const all = [...staticResult.findings, ...runtimeResult.findings];
  const errors = all.filter((f) => f.severity === "error").length;
  const warnings = all.filter((f) => f.severity === "warning").length;
  const report = {
    summary: {
      filesScanned: staticResult.filesScanned, errors, warnings,
      runtimeStatus: runtimeResult.status,
      ...(runtimeResult.reason ? { runtimeNote: runtimeResult.reason } : {}),
      ...(runtimeResult.shots?.length ? { shotsSaved: runtimeResult.shots.length } : {}),
    },
    static: staticResult.findings,
    runtime: runtimeResult,
  };
  if (opts.json) return { exitCode: errors > 0 ? 1 : 0, output: JSON.stringify(report, null, 2) + "\n", report };

  const lines = [
    `vint-ui-design audit — ${staticResult.filesScanned} file(s), ${errors} error(s), ${warnings} warning(s)`,
    `runtime: ${runtimeResult.status}${runtimeResult.reason ? ` (${runtimeResult.reason})` : ` (${runtimeResult.url})`}`,
    ...(runtimeResult.shots?.length ? [`shots: ${runtimeResult.shots.join(", ")}`] : []),
    ...staticResult.findings.map((f) => `  [${f.severity}] ${f.rule} ${f.file}:${f.line} — ${f.detail}`),
    ...runtimeResult.findings.map((f) => `  [${f.severity}] ${f.rule} (${f.context}) — ${f.detail}`),
  ];
  return { exitCode: errors > 0 ? 1 : 0, output: lines.join("\n") + "\n", report };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (isMain) {
  try {
    const res = await runAudit(process.argv.slice(2));
    process.stdout.write(res.output);
    process.exit(res.exitCode);
  } catch (err) {
    process.stderr.write(`audit-ui: ${err.message}\n`);
    process.exit(1);
  }
}
