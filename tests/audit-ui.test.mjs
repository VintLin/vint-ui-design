import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  auditSourceText,
  findChrome,
  parseArgs,
  runAudit,
  runRuntimeAudit,
} from "../scripts/audit-ui.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, "..");
const SCRIPT_PATH = join(REPO_ROOT, "scripts/audit-ui.mjs");
const TOKENS_CSS = join(REPO_ROOT, "references/tokens.css");

test("parseArgs parses paths, flags, and rejects unknown options or invalid URLs", () => {
  assert.deepEqual(parseArgs(["src", "--json"]), {
    paths: ["src"],
    url: null,
    shot: null,
    json: true,
    help: false,
  });
  assert.deepEqual(parseArgs(["--url=http://127.0.0.1:4321", "--shot", "qa-shots", "app.tsx"]), {
    paths: ["app.tsx"],
    url: "http://127.0.0.1:4321",
    shot: "qa-shots",
    json: false,
    help: false,
  });
  assert.equal(parseArgs(["--help"]).help, true);
  assert.throws(() => parseArgs(["--unknown"]), /Unknown option/);
  assert.throws(() => parseArgs(["--url", "ftp://bad"]), /Invalid --url/);
  assert.throws(() => parseArgs(["--shot", "qa-shots"]), /--shot requires --url/);
  assert.throws(() => parseArgs(["--url", "http://127.0.0.1:4321", "--shot"]), /Invalid --shot/);
});

test("auditSourceText detects all static vint-ui-design violations", () => {
  const badTsx = `
export function BadCard() {
  return (
    <div className="font-semibold transition-all bg-[#ffffff]">
      <h2 style={{ fontWeight: 700, color: "#09090B" }}>🚀 Launch</h2>
      <Github strokeWidth={2} />
    </div>
  );
}
`;
  const findings = auditSourceText(badTsx, "src/BadCard.tsx");
  const rules = new Set(findings.map((f) => f.rule));
  assert.ok(rules.has("weight-cap"), "flags bold Tailwind & inline weights");
  assert.ok(rules.has("transition-all"), "flags transition-all");
  assert.ok(rules.has("ui-emoji"), "flags UI emoji chrome");
  assert.ok(rules.has("hardcoded-hex"), "flags hardcoded hex colors");
  assert.ok(rules.has("icon-stroke-width"), "flags strokeWidth >= 2");
  assert.equal(findings.filter((f) => f.rule === "weight-cap").length, 2);
  assert.equal(findings.filter((f) => f.rule === "hardcoded-hex").length, 2);

  const badCss = `
.card {
  font-weight: bold;
  transition: all 200ms ease;
  border-color: #e4e4e7;
}
`;
  const cssRules = new Set(auditSourceText(badCss, "src/card.css").map((f) => f.rule));
  assert.deepEqual(cssRules, new Set(["weight-cap", "transition-all", "hardcoded-hex"]));

  const badAstro = `---
const title = "Portal";
---
<div id="mount"></div>
<script>
  document.getElementById("mount").innerHTML = "<p class='item'>ok</p>";
</script>
<style>
  .item { color: var(--ink); }
</style>
`;
  const astroFindings = auditSourceText(badAstro, "src/pages/index.astro");
  assert.equal(astroFindings.length, 1);
  assert.equal(astroFindings[0].rule, "astro-dynamic-global");
  assert.equal(astroFindings[0].severity, "warning");

  const rawControlsTsx = `
export function RawControls() {
  return (
    <div>
      <select><option>A</option></select>
      <input type="date" />
      <input type="text" />
      <select>{/* vint-audit-ignore */}</select>
    </div>
  );
}
`;
  const rawFindings = auditSourceText(rawControlsTsx, "src/RawControls.tsx");
  assert.equal(rawFindings.length, 2);
  assert.ok(rawFindings.every((f) => f.rule === "native-complex-control" && f.severity === "warning"));
  assert.deepEqual(auditSourceText('<select><option>A</option></select><input type="date" />', "public/demo.html"), []);
});

test("auditSourceText respects valid hairline patterns, token blocks, and inline ignores", () => {
  const validTsx = `
export function GoodForm() {
  return (
    <form className="ds-frame">
      <div className="border-t border-[var(--line)] px-4 py-3.5">
        <span className="font-medium text-[var(--ink)]">01 产品类型</span>
        <button className="ds-btn-primary">✓ 已复制 ← → ↗</button>
        <Github size={14} strokeWidth={1.5} />
        <Sun size={14} strokeWidth={1.6} />
      </div>
      {/* Intentional brand badge exception: vint-audit-ignore */}
      <span className="bg-[#2563EB] font-bold">ignored /* vint-audit-ignore */</span>
    </form>
  );
}
`;
  assert.deepEqual(auditSourceText(validTsx, "src/GoodForm.tsx"), []);

  const validTokenCss = `
:root {
  --bg: #FFFFFF;
  --ink: #09090B;
}
html.dark,
:root[data-theme="dark"] {
  --bg: #050505;
  --ink: #F4F4F5;
}
.panel {
  color: var(--ink);
  font-weight: 500;
  transition: border-color 160ms ease, color 160ms ease;
}
`;
  assert.deepEqual(auditSourceText(validTokenCss, "src/app.css"), []);

  const validAstro = `---
---
<div id="mount"></div>
<script>document.getElementById("mount").innerHTML = "<span>ok</span>";</script>
<style is:global>
  #mount span { color: var(--ink); }
</style>
`;
  assert.deepEqual(auditSourceText(validAstro, "src/pages/ok.astro"), []);
});

test("canonical references/tokens.css passes static audit cleanly", async () => {
  const res = await runAudit([TOKENS_CSS, "--json"]);
  assert.equal(res.exitCode, 0);
  const parsed = JSON.parse(res.output);
  assert.equal(parsed.summary.filesScanned, 1);
  assert.equal(parsed.summary.errors, 0);
  assert.equal(parsed.summary.warnings, 0);
  assert.equal(parsed.summary.runtimeStatus, "skipped");
});

test("runtime audit degrades gracefully when browser binary is absent", async () => {
  assert.equal(findChrome("/nonexistent/path/to/chrome"), null);
  const runtime = await runRuntimeAudit("http://127.0.0.1:4321", { chromePath: null, shotDir: "unused-shots" });
  assert.equal(runtime.status, "skipped");
  assert.match(runtime.reason, /not found|not run/i);
  assert.deepEqual(runtime.findings, []);
  assert.deepEqual(runtime.shots, []);
});

test("CLI exit codes and --json output work end-to-end on temp fixtures", () => {
  const helpRun = spawnSync(process.execPath, [SCRIPT_PATH, "--help"], { encoding: "utf8" });
  assert.equal(helpRun.status, 0);
  assert.match(helpRun.stdout, /Usage: node scripts\/audit-ui\.mjs/);

  const emptyRun = spawnSync(process.execPath, [SCRIPT_PATH], { encoding: "utf8" });
  assert.equal(emptyRun.status, 1);

  const dir = mkdtempSync(join(tmpdir(), "vint-ui-test-"));
  try {
    writeFileSync(
      join(dir, "clean.css"),
      ":root { --bg: #FFFFFF; }\n.ds-frame { border: 1px solid var(--line); font-weight: 500; }\n",
    );
    const clean = spawnSync(
      process.execPath,
      [SCRIPT_PATH, dir, "--url", "http://127.0.0.1:1", "--json"],
      { encoding: "utf8", env: { ...process.env, CHROME_PATH: "/nonexistent/chrome" } },
    );
    assert.equal(clean.status, 0);
    const cleanJson = JSON.parse(clean.stdout);
    assert.equal(cleanJson.summary.errors, 0);
    assert.equal(cleanJson.summary.runtimeStatus, "skipped");
    assert.match(cleanJson.summary.runtimeNote, /not run/i);

    writeFileSync(join(dir, "bad.tsx"), '<div className="font-bold">🔥</div>\n');
    const failing = spawnSync(process.execPath, [SCRIPT_PATH, dir, "--json"], { encoding: "utf8" });
    assert.equal(failing.status, 1);
    const failJson = JSON.parse(failing.stdout);
    assert.equal(failJson.summary.errors, 2);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
