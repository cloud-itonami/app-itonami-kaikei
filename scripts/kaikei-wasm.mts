// Kaikei WASM kernel build / verify (AWAI-4770, restricted-wasm-v1).
//
// Subcommands:
//   build   cargo build the Rust kernel for wasm32-unknown-unknown, copy the
//           artifact to wasm/kaikei-rules.wasm and (re)emit
//           operations/wasm-manifest.json from the real bytes.
//   verify  check the checked-in artifact against the manifest without
//           rebuilding: SHA-256, byteLength, exact imports [], expected
//           function exports, memory pages and the byte budget.
//
// Zero .sh/.mjs: TypeScript run directly by Node 22+
// (node scripts/kaikei-wasm.mts build|verify), wired as pnpm wasm:build /
// wasm:verify. Cargo is located via $CARGO, rustup, or Homebrew rustup.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  APP_ID,
  KAIKEI_REQUIRED_EXPORTS,
  LEGACY_APP_IDS,
  PARITY_SOURCE,
  UI_RESOURCE_URI,
  WASM_ARTIFACT_PATH,
  WASM_PROFILE,
  WASM_SCHEMA,
  WASM_TARGET,
  type KaikeiWasmManifest,
} from "./kaikei-wasm-schema.mts";
export {
  APP_ID,
  KAIKEI_REQUIRED_EXPORTS,
  LEGACY_APP_IDS,
  PARITY_SOURCE,
  UI_RESOURCE_URI,
  WASM_ARTIFACT_PATH,
  WASM_PROFILE,
  WASM_SCHEMA,
  WASM_TARGET,
  type KaikeiWasmManifest,
} from "./kaikei-wasm-schema.mts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const crateDir = resolve(root, "wasm/kaikei-rules");
const artifactPath = resolve(root, WASM_ARTIFACT_PATH);
const manifestPath = resolve(root, "operations/wasm-manifest.json");
const targetDir = process.env.CARGO_TARGET_DIR || resolve(root, "wasm/.target");

export const BUDGETS = { maxBytes: 65536, maxMemoryPages: 1 } as const;
export const EXPECTED_FUNCTION_EXPORTS = KAIKEI_REQUIRED_EXPORTS;

function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function appVersion(): string {
  const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")) as { version?: string };
  return pkg.version ?? "0.0.0";
}

function inspectModule(bytes: Uint8Array): {
  imports: string[];
  exports: Array<{ name: string; kind: WebAssembly.ImportExportKind }>;
  memoryPages: number;
} {
  const source = new Uint8Array(bytes.byteLength);
  source.set(bytes);
  const mod = new WebAssembly.Module(source);
  const imports = WebAssembly.Module.imports(mod).map((i) => `${i.module}.${i.name}:${i.kind}`);
  const exports = WebAssembly.Module.exports(mod).map((e) => ({ name: e.name, kind: e.kind }));
  if (imports.length > 0) {
    return { imports, exports, memoryPages: 0 };
  }
  const instance = new WebAssembly.Instance(mod, {});
  const memories = Object.values(instance.exports).filter(
    (value): value is WebAssembly.Memory => value instanceof WebAssembly.Memory,
  );
  const memoryPages = memories.reduce((sum, memory) => sum + memory.buffer.byteLength / 65536, 0);
  return { imports, exports, memoryPages };
}

export function buildManifest(bytes: Uint8Array): KaikeiWasmManifest {
  const { imports, exports, memoryPages } = inspectModule(bytes);
  if (imports.length !== 0) {
    throw new Error(`kernel must have zero imports, got ${JSON.stringify(imports)}`);
  }
  if (bytes.byteLength > BUDGETS.maxBytes) {
    throw new Error(`kernel byteLength ${bytes.byteLength} exceeds budget ${BUDGETS.maxBytes}`);
  }
  if (memoryPages > BUDGETS.maxMemoryPages) {
    throw new Error(`kernel memoryPages ${memoryPages} exceeds budget ${BUDGETS.maxMemoryPages}`);
  }
  const exportKinds = new Map(exports.map((e) => [e.name, e.kind]));
  for (const name of EXPECTED_FUNCTION_EXPORTS) {
    const kind = exportKinds.get(name);
    if (kind === undefined) throw new Error(`kernel is missing required export ${name}`);
    if (kind !== "function") throw new Error(`kernel export ${name} has kind ${kind} (expected function)`);
  }
  return {
    schema: WASM_SCHEMA,
    appId: APP_ID,
    legacyAppIds: [...LEGACY_APP_IDS],
    appVersion: appVersion(),
    profile: WASM_PROFILE,
    target: WASM_TARGET,
    artifactPath: WASM_ARTIFACT_PATH,
    sha256: sha256Hex(bytes),
    byteLength: bytes.byteLength,
    imports: [],
    exports: [...EXPECTED_FUNCTION_EXPORTS],
    budgets: { ...BUDGETS },
    uiResourceUri: UI_RESOURCE_URI,
    paritySource: PARITY_SOURCE,
  };
}

function cargoBin(): string {
  if (process.env.CARGO) return process.env.CARGO;
  for (const rustup of ["rustup", "/opt/homebrew/opt/rustup/bin/rustup"]) {
    try {
      const resolved = execFileSync(rustup, ["which", "cargo"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
      if (resolved) return resolved;
    } catch {
      // Try next candidate.
    }
  }
  if (existsSync("/opt/homebrew/opt/rustup/bin/cargo")) {
    return "/opt/homebrew/opt/rustup/bin/cargo";
  }
  return "cargo";
}

function build(): void {
  const cargo = cargoBin();
  mkdirSync(targetDir, { recursive: true });
  mkdirSync(resolve(root, "operations"), { recursive: true });
  const envPath = isAbsolute(cargo)
    ? `${dirname(cargo)}:${process.env.PATH ?? ""}`
    : process.env.PATH ?? "";
  execFileSync(
    cargo,
    [
      "build",
      "--release",
      "--target",
      WASM_TARGET,
      "--manifest-path",
      resolve(crateDir, "Cargo.toml"),
    ],
    {
      cwd: root,
      stdio: "inherit",
      env: {
        ...process.env,
        PATH: envPath,
        CARGO_TARGET_DIR: targetDir,
        RUSTFLAGS: "-C panic=abort -C link-arg=-z -C link-arg=stack-size=8192 -C link-arg=--initial-memory=65536",
      },
    },
  );
  const built = resolve(targetDir, "wasm32-unknown-unknown/release/kaikei_rules.wasm");
  if (!existsSync(built)) throw new Error(`cargo did not produce ${built}`);
  const bytes = readFileSync(built);
  writeFileSync(artifactPath, bytes);
  const manifest = buildManifest(bytes);
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  process.stdout.write(
    `built ${manifest.artifactPath} ${manifest.byteLength} bytes sha256=${manifest.sha256} exports=${manifest.exports.length}\n`,
  );
}

export function verifyManifest(bytes: Uint8Array, manifest: KaikeiWasmManifest): string[] {
  const problems: string[] = [];
  if (manifest.schema !== WASM_SCHEMA) {
    problems.push(`schema mismatch: actual ${manifest.schema}, expected ${WASM_SCHEMA}`);
  }
  if (manifest.profile !== WASM_PROFILE) {
    problems.push(`profile mismatch: actual ${manifest.profile}, expected ${WASM_PROFILE}`);
  }
  if (manifest.target !== WASM_TARGET) {
    problems.push(`target mismatch: actual ${manifest.target}, expected ${WASM_TARGET}`);
  }
  if (manifest.artifactPath !== WASM_ARTIFACT_PATH) {
    problems.push(`artifactPath mismatch: actual ${manifest.artifactPath}, expected ${WASM_ARTIFACT_PATH}`);
  }
  if (manifest.appId !== APP_ID) {
    problems.push(`appId mismatch: actual ${manifest.appId}, expected ${APP_ID}`);
  }
  if (manifest.uiResourceUri !== UI_RESOURCE_URI) {
    problems.push(`uiResourceUri mismatch: actual ${manifest.uiResourceUri}, expected ${UI_RESOURCE_URI}`);
  }
  if (manifest.paritySource !== PARITY_SOURCE) {
    problems.push(`paritySource mismatch: actual ${manifest.paritySource}, expected ${PARITY_SOURCE}`);
  }
  if (manifest.legacyAppIds !== undefined) {
    if (!Array.isArray(manifest.legacyAppIds)) {
      problems.push("legacyAppIds must be an array of non-empty strings");
    } else {
      const seen = new Set<string>();
      for (const entry of manifest.legacyAppIds) {
        if (typeof entry !== "string" || entry.trim() === "" || entry.trim() !== entry) {
          problems.push("legacyAppIds entries must be non-empty trimmed strings");
        } else if (entry === manifest.appId) {
          problems.push(`legacyAppIds must not repeat canonical appId ${manifest.appId}`);
        } else if (seen.has(entry)) {
          problems.push(`duplicate legacyAppIds entry ${entry}`);
        } else {
          seen.add(entry);
        }
      }
    }
  }
  if (bytes.byteLength > manifest.budgets.maxBytes) {
    problems.push(`byteLength ${bytes.byteLength} exceeds budget ${manifest.budgets.maxBytes}`);
  }
  if (bytes.byteLength !== manifest.byteLength) {
    problems.push(`byteLength mismatch: actual ${bytes.byteLength}, manifest ${manifest.byteLength}`);
  }
  const digest = sha256Hex(bytes);
  if (digest !== manifest.sha256) {
    problems.push(`sha256 mismatch: actual ${digest}, manifest ${manifest.sha256}`);
  }
  let inspected: ReturnType<typeof inspectModule>;
  try {
    inspected = inspectModule(bytes);
  } catch (error) {
    problems.push(`module does not compile: ${error instanceof Error ? error.message : String(error)}`);
    return problems;
  }
  if (inspected.imports.length !== 0) {
    problems.push(`expected zero imports, got ${JSON.stringify(inspected.imports)}`);
  }
  if (JSON.stringify(manifest.imports) !== "[]") {
    problems.push(`manifest imports must be [], got ${JSON.stringify(manifest.imports)}`);
  }
  const exportKinds = new Map(inspected.exports.map((e) => [e.name, e.kind]));
  for (const name of EXPECTED_FUNCTION_EXPORTS) {
    const kind = exportKinds.get(name);
    if (kind === undefined) problems.push(`missing export ${name}`);
    else if (kind !== "function") problems.push(`export ${name} has kind ${kind} (expected function)`);
    if (!manifest.exports.includes(name)) problems.push(`manifest missing export ${name}`);
  }
  for (const name of manifest.exports) {
    const kind = exportKinds.get(name);
    if (kind === undefined) problems.push(`manifest declares missing export ${name}`);
    else if (kind !== "function") problems.push(`manifest declares non-function export ${name} (${kind})`);
  }
  if (inspected.memoryPages > manifest.budgets.maxMemoryPages) {
    problems.push(`memory pages ${inspected.memoryPages} exceeds budget ${manifest.budgets.maxMemoryPages}`);
  }
  return problems;
}

function verify(): void {
  if (!existsSync(artifactPath)) throw new Error(`missing artifact ${artifactPath} (run pnpm wasm:build)`);
  if (!existsSync(manifestPath)) throw new Error(`missing manifest ${manifestPath} (run pnpm wasm:build)`);
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as KaikeiWasmManifest;
  const problems = verifyManifest(readFileSync(artifactPath), manifest);
  if (problems.length > 0) {
    throw new Error(`wasm verify failed:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  }
  process.stdout.write(
    `wasm verify ok: ${manifest.byteLength} bytes sha256=${manifest.sha256} imports=0 exports=${manifest.exports.length}\n`,
  );
}

const command = process.argv[2];
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (command === "build") build();
  else if (command === "verify") verify();
  else throw new Error("usage: node scripts/kaikei-wasm.mts <build|verify>");
}
