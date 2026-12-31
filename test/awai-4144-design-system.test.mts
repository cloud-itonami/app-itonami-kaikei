import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { createKaikeiSession } from "../semantic/session.mts";
import { renderConfirmation, renderKaikeiSemanticPanel, type ViewNode } from "../semantic/view.mts";

const ROOT = resolve(import.meta.dirname, "..");

// Assembled dynamically so this guard test itself yields zero raw G2 matches.
const FORBIDDEN_MARKERS = [
  ["jp", "go", "dds"].join("-"),
  ["jp", "go", "dds"].join("_"),
  ["dds", "lock"].join("."),
  ["dds", "css"].join("."),
  ["dads", ""].join("-"),
  ["dds", "ext", ""].join("-"),
  ["jpGo", "Digital", "DesignSystem"].join(""),
];

const FORBIDDEN_RE = new RegExp(
  FORBIDDEN_MARKERS.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"),
);

const LEGACY_TOKEN_RE = /--color-(?:neutral|primitive)-/;

const LIGHT_TOKENS = {
  paper: "#f6f3ec",
  surface: "#fffdf7",
  ink: "#172c29",
  muted: "#415e57",
  action: "#00655b",
  "action-hover": "#005047",
  "on-action": "#fffdf7",
  focus: "#8e381e",
  line: "#71867e",
} as const;

const DARK_TOKENS = {
  paper: "#101918",
  surface: "#1b2926",
  ink: "#f0f5ee",
  muted: "#b4c8bf",
  action: "#8ee0c5",
  "action-hover": "#a9eedd",
  "on-action": "#0d241d",
  focus: "#ffac84",
  line: "#899e94",
} as const;

const LIGHT_STATUS_TOKENS = {
  danger: "#9b2226",
  "danger-bg": "#fdf1ef",
  warn: "#7d4700",
  "warn-bg": "#fdf7e7",
  info: "#0c4a6e",
  "info-bg": "#ebf4fa",
} as const;

const DARK_STATUS_TOKENS = {
  danger: "#ff9c97",
  "danger-bg": "#35191a",
  warn: "#f6c478",
  "warn-bg": "#302412",
  info: "#93d5ff",
  "info-bg": "#132a3a",
} as const;

const BINARY_EXT_RE =
  /\.(?:png|webp|jpe?g|gif|ico|gz|tar|tgz|wasm|pdf|woff2?|ttf|otf|zip|bin|dmg|exe|so|dylib|a|o|jar|class|pack|idx|svg)$/i;

function srgbToLinear(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function allNodes(node: ViewNode): ViewNode[] {
  return "children" in node ? [node, ...node.children.flatMap(allNodes)] : [node];
}

test("G2: zero forbidden legacy design-system references across tracked non-md files", () => {
  const tracked = execFileSync("git", ["ls-files", "-z"], {
    cwd: ROOT,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  })
    .split("\0")
    .filter((rel) => rel && !rel.endsWith(".md") && !BINARY_EXT_RE.test(rel));

  const hits: string[] = [];
  for (const rel of tracked) {
    const full = resolve(ROOT, rel);
    if (!existsSync(full)) continue;
    const buf = readFileSync(full);
    if (buf.subarray(0, 4096).includes(0)) continue;
    const text = buf.toString("utf8");
    if (FORBIDDEN_RE.test(text)) hits.push(rel);
  }
  assert.deepEqual(hits, []);
});

test("declares canonical AWAI-4144 tokens, 44px targets, 3px focus ring, reduced-motion, and forced-colors", () => {
  const targets = [
    "site/kaikei/page.cljk",
    "appview/kaikei-core-kaikei01/cljs/public/index.html",
    "site/mcp/taxreturn.html",
    ...(existsSync(resolve(ROOT, "out/site/index.html")) ? ["out/site/index.html"] : []),
  ];

  for (const rel of targets) {
    const text = readFileSync(resolve(ROOT, rel), "utf8");
    for (const [k, v] of Object.entries(LIGHT_TOKENS)) {
      assert.match(text, new RegExp(`--${k}:\\s*${v}`, "i"), `${rel} missing light --${k}: ${v}`);
    }
    for (const [k, v] of Object.entries(DARK_TOKENS)) {
      assert.match(text, new RegExp(`--${k}:\\s*${v}`, "i"), `${rel} missing dark --${k}: ${v}`);
    }
    assert.match(text, /--rule:\s*color-mix\(in srgb,\s*var\(--line\) 22%,\s*transparent\)/, `${rel} missing --rule`);
    assert.match(text, /--radius:\s*\.875rem/, `${rel} missing --radius`);
    assert.ok(text.includes("44px"), `${rel} missing 44px target`);
    assert.match(text, /outline:\s*3px solid var\(--focus\)/, `${rel} missing 3px focus outline`);
    assert.ok(text.includes("prefers-reduced-motion: reduce"), `${rel} missing prefers-reduced-motion`);
    assert.ok(text.includes("forced-colors: active"), `${rel} missing forced-colors`);
    assert.equal(LEGACY_TOKEN_RE.test(text), false, `${rel} contains legacy neutral/primitive color token`);
  }
});

test("satisfies WCAG 2.2 AA contrast for canonical light and dark color pairs", () => {
  const textPairs: ReadonlyArray<readonly [string, string, string]> = [
    ["light ink/paper", LIGHT_TOKENS.ink, LIGHT_TOKENS.paper],
    ["light ink/surface", LIGHT_TOKENS.ink, LIGHT_TOKENS.surface],
    ["light muted/paper", LIGHT_TOKENS.muted, LIGHT_TOKENS.paper],
    ["light muted/surface", LIGHT_TOKENS.muted, LIGHT_TOKENS.surface],
    ["light on-action/action", LIGHT_TOKENS["on-action"], LIGHT_TOKENS.action],
    ["light on-action/action-hover", LIGHT_TOKENS["on-action"], LIGHT_TOKENS["action-hover"]],
    ["light action/paper", LIGHT_TOKENS.action, LIGHT_TOKENS.paper],
    ["light action/surface", LIGHT_TOKENS.action, LIGHT_TOKENS.surface],
    ["light focus/paper", LIGHT_TOKENS.focus, LIGHT_TOKENS.paper],
    ["light focus/surface", LIGHT_TOKENS.focus, LIGHT_TOKENS.surface],
    ["light danger/surface", LIGHT_STATUS_TOKENS.danger, LIGHT_TOKENS.surface],
    ["light danger/danger-bg", LIGHT_STATUS_TOKENS.danger, LIGHT_STATUS_TOKENS["danger-bg"]],
    ["light on-action/danger", LIGHT_TOKENS["on-action"], LIGHT_STATUS_TOKENS.danger],
    ["light warn/surface", LIGHT_STATUS_TOKENS.warn, LIGHT_TOKENS.surface],
    ["light warn/warn-bg", LIGHT_STATUS_TOKENS.warn, LIGHT_STATUS_TOKENS["warn-bg"]],
    ["light info/surface", LIGHT_STATUS_TOKENS.info, LIGHT_TOKENS.surface],
    ["light info/info-bg", LIGHT_STATUS_TOKENS.info, LIGHT_STATUS_TOKENS["info-bg"]],
    ["dark ink/paper", DARK_TOKENS.ink, DARK_TOKENS.paper],
    ["dark ink/surface", DARK_TOKENS.ink, DARK_TOKENS.surface],
    ["dark muted/paper", DARK_TOKENS.muted, DARK_TOKENS.paper],
    ["dark muted/surface", DARK_TOKENS.muted, DARK_TOKENS.surface],
    ["dark on-action/action", DARK_TOKENS["on-action"], DARK_TOKENS.action],
    ["dark on-action/action-hover", DARK_TOKENS["on-action"], DARK_TOKENS["action-hover"]],
    ["dark action/paper", DARK_TOKENS.action, DARK_TOKENS.paper],
    ["dark action/surface", DARK_TOKENS.action, DARK_TOKENS.surface],
    ["dark focus/paper", DARK_TOKENS.focus, DARK_TOKENS.paper],
    ["dark focus/surface", DARK_TOKENS.focus, DARK_TOKENS.surface],
    ["dark danger/surface", DARK_STATUS_TOKENS.danger, DARK_TOKENS.surface],
    ["dark danger/danger-bg", DARK_STATUS_TOKENS.danger, DARK_STATUS_TOKENS["danger-bg"]],
    ["dark on-action/danger", DARK_TOKENS["on-action"], DARK_STATUS_TOKENS.danger],
    ["dark warn/surface", DARK_STATUS_TOKENS.warn, DARK_TOKENS.surface],
    ["dark warn/warn-bg", DARK_STATUS_TOKENS.warn, DARK_STATUS_TOKENS["warn-bg"]],
    ["dark info/surface", DARK_STATUS_TOKENS.info, DARK_TOKENS.surface],
    ["dark info/info-bg", DARK_STATUS_TOKENS.info, DARK_STATUS_TOKENS["info-bg"]],
  ];
  for (const [label, fg, bg] of textPairs) {
    assert.ok(contrastRatio(fg, bg) >= 4.5, `${label} contrast ${contrastRatio(fg, bg).toFixed(2)} < 4.5`);
  }

  const uiBorderPairs: ReadonlyArray<readonly [string, string, string]> = [
    ["light line/paper", LIGHT_TOKENS.line, LIGHT_TOKENS.paper],
    ["light line/surface", LIGHT_TOKENS.line, LIGHT_TOKENS.surface],
    ["dark line/paper", DARK_TOKENS.line, DARK_TOKENS.paper],
    ["dark line/surface", DARK_TOKENS.line, DARK_TOKENS.surface],
  ];
  for (const [label, fg, bg] of uiBorderPairs) {
    assert.ok(contrastRatio(fg, bg) >= 3.0, `${label} contrast ${contrastRatio(fg, bg).toFixed(2)} < 3.0`);
  }
});

test("semantic view uses kk-btn classes and preserves AWAI-4152 confirmation dialog focus contract", () => {
  const session = createKaikeiSession(() => "2026-12-09T00:00:00.000Z");
  const ledgerRes = session.dispatch({
    op: "kaikei.ledger.create",
    targetObjectApiName: "KaikeiLedger",
    actor: { kind: "human", id: "owner:test" },
    params: { ledgerId: "l-4144", fiscalYear: 2025, entityName: "テスト株式会社" },
  });
  assert.equal(ledgerRes.status, "applied");

  const panelNodes = allNodes(renderKaikeiSemanticPanel(session.screen("kaikei.ledger"), session.audit()));
  const buttons = panelNodes.filter((n) => "tag" in n && n.tag === "button");
  assert.ok(buttons.length > 0);
  for (const button of buttons) {
    assert.ok("tag" in button);
    assert.ok(button.attrs.class?.split(/\s+/).includes("kk-btn"), `button missing kk-btn: ${button.attrs.class}`);
    assert.equal(FORBIDDEN_RE.test(button.attrs.class ?? ""), false);
  }

  const resetRes = session.dispatch({
    op: "kaikei.ledger.reset",
    targetObjectApiName: "KaikeiLedger",
    actor: { kind: "human", id: "owner:test" },
    params: { objectToModifyParameter: "l-4144" },
  });
  assert.equal(resetRes.status, "approval-required");

  const dialogNodes = allNodes(renderConfirmation(resetRes.card));
  const cancelBtn = dialogNodes.find((n) => "tag" in n && n.tag === "button" && n.attrs["data-decision"] === "cancel");
  const approveBtn = dialogNodes.find((n) => "tag" in n && n.tag === "button" && n.attrs["data-decision"] === "approve");
  assert.ok(cancelBtn && "tag" in cancelBtn);
  assert.ok(approveBtn && "tag" in approveBtn);
  assert.equal("autofocus" in cancelBtn.attrs, true);
  assert.ok(cancelBtn.attrs.class?.split(/\s+/).includes("kk-btn"));
  assert.ok(approveBtn.attrs.class?.split(/\s+/).includes("kk-btn"));
  assert.equal(cancelBtn.attrs["data-variant"], "secondary");
  assert.equal(approveBtn.attrs["data-variant"], "primary");
});
