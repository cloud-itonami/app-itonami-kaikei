// Build the standalone local site preview (out/site/) from site/site.edn without
// requiring a sibling kotoba-lang checkout or network access.
// Mirrors scripts/build-site.cljk's asset layout and relative-only reference gate.
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { dirname, join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const outDir = resolve(root, process.argv[2] ?? "out/site");
const siteEdnPath = join(root, "site", "site.edn");
const pageCljkPath = join(root, "site", "kaikei", "page.cljk");
const appviewHtmlPath = join(root, "appview", "kaikei-core-kaikei01", "cljs", "public", "index.html");

const rawSiteEdn = readFileSync(siteEdnPath, "utf8");

function stripEdnComments(edn: string): string {
  let out = "";
  let inString = false;
  let escaped = false;
  let inComment = false;
  for (let i = 0; i < edn.length; i += 1) {
    const ch = edn[i];
    if (inComment) {
      if (ch === "\n") {
        inComment = false;
        out += ch;
      }
      continue;
    }
    if (inString) {
      out += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === ";") {
      inComment = true;
      continue;
    }
    if (ch === '"') {
      inString = true;
    }
    out += ch;
  }
  return out;
}

const siteEdn = stripEdnComments(rawSiteEdn);

function readEdnStringField(edn: string, key: string): string {
  const match = new RegExp(`:${key}\\s+"((?:\\\\.|[^"\\\\])*)"`).exec(edn);
  if (!match) {
    throw new Error(`missing :${key} in site/site.edn`);
  }
  return JSON.parse(`"${match[1]}"`) as string;
}

function readEdnVectorBlock(edn: string, key: string): string {
  const match = new RegExp(`:${key}\\s+\\[`).exec(edn);
  if (!match) {
    throw new Error(`missing vector for :${key} in site/site.edn`);
  }
  const open = match.index + match[0].length - 1;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = open; i < edn.length; i += 1) {
    const ch = edn[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === "[") {
      depth += 1;
    } else if (ch === "]") {
      depth -= 1;
      if (depth === 0) {
        return edn.slice(open, i + 1);
      }
    }
  }
  throw new Error(`unterminated vector for :${key} in site/site.edn`);
}

function readEdnStrings(block: string): string[] {
  const values: string[] = [];
  for (const match of block.matchAll(/"((?:\\.|[^"\\])*)"/g)) {
    values.push(JSON.parse(`"${match[1]}"`) as string);
  }
  return values;
}

interface SourceEntry {
  from: string;
  to: string;
  repo?: string;
}

function readEdnSourceEntries(block: string): SourceEntry[] {
  const entries: SourceEntry[] = [];
  for (const match of block.matchAll(/\{([^{}]+)\}/g)) {
    const body = match[1];
    const fromMatch = /:from\s+"((?:\\.|[^"\\])*)"/.exec(body);
    const toMatch = /:to\s+"((?:\\.|[^"\\])*)"/.exec(body);
    const repoMatch = /:repo\s+"((?:\\.|[^"\\])*)"/.exec(body);
    if (!fromMatch || !toMatch) {
      throw new Error(`invalid source entry in site/site.edn: ${match[0]}`);
    }
    entries.push({
      from: JSON.parse(`"${fromMatch[1]}"`) as string,
      to: JSON.parse(`"${toMatch[1]}"`) as string,
      repo: repoMatch ? (JSON.parse(`"${repoMatch[1]}"`) as string) : undefined,
    });
  }
  return entries;
}

function readAppCss(pageCljk: string): string {
  const defIndex = pageCljk.indexOf("(def app-css");
  if (defIndex < 0) {
    throw new Error("missing app-css in site/kaikei/page.cljk");
  }
  // Skip docstring literal, then read the CSS string literal.
  const literals: string[] = [];
  let i = defIndex;
  while (i < pageCljk.length && literals.length < 2) {
    if (pageCljk[i] !== '"') {
      i += 1;
      continue;
    }
    let j = i + 1;
    let escaped = false;
    while (j < pageCljk.length) {
      const ch = pageCljk[j];
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        break;
      }
      j += 1;
    }
    literals.push(pageCljk.slice(i + 1, j).replace(/\\"/g, '"').replace(/\\\\/g, "\\"));
    i = j + 1;
  }
  if (literals.length < 2) {
    throw new Error("could not extract app-css string from site/kaikei/page.cljk");
  }
  return literals[1];
}

function resolveDdsCss(): string {
  const candidates = [
    process.env.DDS_CSS,
    process.env.KOTOBA_LANG
      ? join(process.env.KOTOBA_LANG, "jp-go-digital-design-system", "resources", "jp_go_dds", "dds.css")
      : undefined,
    resolve(root, "..", "..", "kotoba-lang", "jp-go-digital-design-system", "resources", "jp_go_dds", "dds.css"),
  ].filter((p): p is string => Boolean(p));

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return readFileSync(candidate, "utf8");
    }
  }

  // Fallback: reuse the vendored DADS stylesheet already checked into the repo.
  const html = readFileSync(appviewHtmlPath, "utf8");
  const styleMatch = /<style>([\s\S]*?)<\/style>/.exec(html);
  if (!styleMatch) {
    throw new Error(`vendored DADS CSS not found in ${appviewHtmlPath}`);
  }
  return styleMatch[1];
}

// Standalone CLJS shim for the kotoba.lang.text functions used by src/kaikei/*.cljk
// and site/app.cljk when kotoba-lang/text is not checked out beside this repository.
const STANDALONE_KOTOBA_LANG_TEXT = `(ns kotoba.lang.text
  (:refer-clojure :exclude [replace re-find re-matches re-seq])
  (:require [clojure.string :as s]))

(defn join
  ([coll] (apply str coll))
  ([sep coll] (apply str (interpose sep coll))))

(defn re-quote [s]
  (.replace (str s) (js/RegExp. "[.*+?^$()|[\\\\]\\\\\\\\{}\\\\-]" "g") "\\\\$&"))

(defn split
  ([s re]
   (let [pat (if (string? re) (js/RegExp. (re-quote re)) re)]
     (s/split (str s) pat)))
  ([s re limit]
   (let [pat (if (string? re) (js/RegExp. (re-quote re)) re)]
     (s/split (str s) pat limit))))

(defn trim [s] (s/trim (str s)))
(defn blank? [s] (or (nil? s) (s/blank? (str s))))
(defn upper [s] (.toUpperCase (str s)))
(defn lower [s] (.toLowerCase (str s)))
(defn starts-with? [s prefix] (.startsWith (str s) (str prefix)))
(defn ends-with? [s suffix] (.endsWith (str s) (str suffix)))
(defn includes? [s sub] (.includes (str s) (str sub)))
(defn index-of
  ([s value] (s/index-of (str s) value))
  ([s value from-index] (s/index-of (str s) value from-index)))
(defn last-index-of
  ([s value] (s/last-index-of (str s) value))
  ([s value from-index] (s/last-index-of (str s) value from-index)))
(defn replace [s match replacement] (s/replace (str s) match replacement))
(defn replace-first [s match replacement] (s/replace-first (str s) match replacement))
(defn re-find [re s] (cljs.core/re-find re (str s)))
(defn re-matches [re s] (cljs.core/re-matches re (str s)))
(defn re-seq [re s] (cljs.core/re-seq re (str s)))

(defn pad-left [s width ch]
  (let [s (str s)
        pad (max 0 (- width (count s)))]
    (str (apply str (repeat pad ch)) s)))

(defn codepoints [s]
  (let [s (str s)
        n (.-length s)]
    (loop [i 0 out []]
      (if (>= i n)
        out
        (let [cp (.codePointAt s i)
              step (if (> cp 0xFFFF) 2 1)]
          (recur (+ i step) (conj out cp)))))))

(defn from-codepoints [cps]
  (apply str (map #(.fromCodePoint js/String %) cps)))
`;

function resolveExternalSource(entry: SourceEntry): string {
  const lib = entry.repo ? entry.repo.split("/").at(-1) : undefined;
  const candidates: string[] = [];
  if (process.env.KOTOBA_LANG && lib) {
    candidates.push(join(process.env.KOTOBA_LANG, lib, entry.from));
  }
  if (lib) {
    candidates.push(resolve(root, "..", "..", "kotoba-lang", lib, entry.from));
  }
  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return readFileSync(candidate, "utf8");
    }
  }
  if (entry.to === "kotoba/lang/text.cljs") {
    return STANDALONE_KOTOBA_LANG_TEXT;
  }
  throw new Error(`missing external source for ${entry.to}: ${candidates.join(", ")}`);
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function copyFile(from: string, to: string): void {
  if (!existsSync(from)) {
    throw new Error(`missing source: ${from}`);
  }
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(from, to);
}

const title = readEdnStringField(siteEdn, "title");
const description = readEdnStringField(siteEdn, "description");
const vendorFiles = readEdnStrings(readEdnVectorBlock(siteEdn, "vendor"));
const externalEntries = readEdnSourceEntries(readEdnVectorBlock(siteEdn, "external"));
const sourceEntries = readEdnSourceEntries(readEdnVectorBlock(siteEdn, "sources"));

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

for (const file of vendorFiles) {
  copyFile(join(root, "site", "vendor", file), join(outDir, "vendor", file));
}

for (const entry of externalEntries) {
  const dest = join(outDir, entry.to);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, resolveExternalSource(entry), "utf8");
}

for (const entry of sourceEntries) {
  copyFile(join(root, entry.from), join(outDir, entry.to));
}

// Emit browser-safe ESM modules for the ontology-derived semantic projection layer.
function emitBrowserTsModule(
  srcRelPath: string,
  destRelPath: string,
  rewrites: ReadonlyArray<readonly [RegExp, string]> = [],
): void {
  const raw = readFileSync(join(root, srcRelPath), "utf8");
  let stripped = stripTypeScriptTypes(raw, { mode: "strip" });
  for (const [pattern, replacement] of rewrites) {
    stripped = stripped.replace(pattern, replacement);
  }
  const dest = join(outDir, destRelPath);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, stripped, "utf8");
}

const ontologyJsonRaw = readFileSync(join(root, "semantic", "model", "ontology.json"), "utf8");
mkdirSync(join(outDir, "semantic"), { recursive: true });
writeFileSync(
  join(outDir, "semantic", "ontology-ir.js"),
  `// Derived from semantic/model/ontology.json.\nexport default ${ontologyJsonRaw};\n`,
  "utf8",
);
emitBrowserTsModule("semantic/model/kaikei-rules.mts", "semantic/kaikei-rules.js");
emitBrowserTsModule("semantic/model/domain-contracts.mts", "semantic/domain-contracts.js");
emitBrowserTsModule("semantic/session.mts", "semantic/session.js", [
  [/from\s+["']\.\/model\/ontology\.json["']\s+with\s*\{\s*type:\s*["']json["']\s*\}/g, 'from "./ontology-ir.js"'],
  [/from\s+["']\.\/model\/domain-contracts\.mts["']/g, 'from "./domain-contracts.js"'],
  [/from\s+["']\.\/model\/kaikei-rules\.mts["']/g, 'from "./kaikei-rules.js"'],
]);
emitBrowserTsModule("semantic/view.mts", "semantic/view.js", [
  [/from\s+["']\.\/session\.mts["']/g, 'from "./session.js"'],
]);
emitBrowserTsModule("semantic/browser.mts", "semantic/browser.js", [
  [/from\s+["']\.\/session\.mts["']/g, 'from "./session.js"'],
  [/from\s+["']\.\/view\.mts["']/g, 'from "./view.js"'],
]);

const ddsCss = resolveDdsCss();
const appCss = readAppCss(readFileSync(pageCljkPath, "utf8"));
const vendorScripts = vendorFiles.map((f) => `    <script src="./vendor/${f}"></script>`).join("\n");
const scittleScripts = [...externalEntries, ...sourceEntries]
  .map((e) => `    <script type="application/x-scittle" src="./${e.to}"></script>`)
  .join("\n");

const html = `<!DOCTYPE html>
<html lang="ja">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="color-scheme" content="light">
    <meta name="theme-color" content="#ffffff">
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <style>${ddsCss}
${appCss}</style>
${vendorScripts}
${scittleScripts}
  </head>
  <body>
    <div id="app">
      <div class="kk-app">
        <header class="kk-header">
          <h1 class="kk-title">kaikei <span class="kk-title-sub">会計</span></h1>
        </header>
        <section class="kk-empty" aria-live="polite">
          <h2 class="kk-h2">読み込んでいます…</h2>
          <p>この道具は JavaScript で動きます。仕訳はこのブラウザの中（IndexedDB）から読み込み、どこにも送信しません。</p>
          <noscript><p class="kk-noscript">JavaScript が無効なので動きません。有効にすると、すべてこのブラウザの中で処理します。</p></noscript>
        </section>
      </div>
    </div>
    <div id="kaikei-semantic-root" class="kk-app"></div>
    <script type="module" src="./semantic/browser.js"></script>
  </body>
</html>
`;

// Zero external references gate (same invariant as scripts/build-site.cljk).
const badRefs: string[] = [];
for (const match of html.matchAll(/(?:src|href)="([^"]*)"/g)) {
  if (!match[1].startsWith("./")) {
    badRefs.push(match[1]);
  }
}
if (badRefs.length > 0) {
  throw new Error(`external or absolute reference: ${JSON.stringify(badRefs)}`);
}

writeFileSync(join(outDir, "index.html"), html, "utf8");
console.log(
  `wrote ${join(outDir, "index.html")} (${html.length} chars) + ${vendorFiles.length} vendor + ${externalEntries.length + sourceEntries.length} scittle sources`,
);
