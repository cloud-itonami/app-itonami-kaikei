// Fail-closed loader for the Kaikei restricted-wasm-v1 rules kernel
// (AWAI-4770). Browser- and Node 22+-compatible: the only platform APIs used
// are WebAssembly plus globalThis.crypto.subtle.digest, with zero Node-only
// imports so this module can ship inside MCP App WebView bundles as-is.
//
// loadKaikeiRulesWasm rejects (fail closed, before instantiation):
//   - invalid manifest identity/shape (schema, profile, target, appId, uri)
//   - byteLength over budget or not exactly manifest.byteLength
//   - SHA-256 mismatch against the manifest
//   - any WASI or undeclared import (manifest.imports is [] here)
//   - any missing or non-function required/declared export
//   - exported memory larger than budgets.maxMemoryPages
import {
  APP_ID,
  KAIKEI_REQUIRED_EXPORTS,
  UI_RESOURCE_URI,
  WASM_ARTIFACT_PATH,
  WASM_PROFILE,
  WASM_SCHEMA,
  WASM_TARGET,
  type KaikeiWasmManifest,
} from "../scripts/kaikei-wasm-schema.mts";

export { KAIKEI_REQUIRED_EXPORTS };
export type KaikeiWasmManifestLike = KaikeiWasmManifest;

const WASM_PAGE_BYTES = 65536;
const SHA256_HEX = /^[0-9a-f]{64}$/;
const I64_MIN = -(1n << 63n);
const I64_MAX = (1n << 63n) - 1n;

export class KaikeiWasmError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "KaikeiWasmError";
    this.code = code;
  }
}

/** Matches either the manifest's canonical appId or an explicitly declared legacy alias. */
export function matchesKaikeiAppId(
  appId: string,
  manifest: Pick<KaikeiWasmManifest, "appId" | "legacyAppIds">,
): boolean {
  return appId === manifest.appId || (manifest.legacyAppIds?.includes(appId) ?? false);
}

function isTrimmedNonEmpty(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.trim() === value;
}

function isWasiNamespace(moduleName: string): boolean {
  return (
    moduleName === "wasi_snapshot_preview1" ||
    moduleName.startsWith("wasi:") ||
    moduleName.startsWith("wasi_")
  );
}

function validateManifestIdentity(manifest: KaikeiWasmManifest): void {
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
    throw new KaikeiWasmError("invalid-manifest", "manifest must be an object");
  }
  if (manifest.schema !== WASM_SCHEMA) {
    throw new KaikeiWasmError("invalid-manifest", `schema ${String(manifest.schema)} !== ${WASM_SCHEMA}`);
  }
  if (manifest.profile !== WASM_PROFILE) {
    throw new KaikeiWasmError("invalid-manifest", `profile ${String(manifest.profile)} !== ${WASM_PROFILE}`);
  }
  if (manifest.target !== WASM_TARGET) {
    throw new KaikeiWasmError("invalid-manifest", `target ${String(manifest.target)} !== ${WASM_TARGET}`);
  }
  if (manifest.artifactPath !== WASM_ARTIFACT_PATH) {
    throw new KaikeiWasmError(
      "invalid-manifest",
      `artifactPath ${String(manifest.artifactPath)} !== ${WASM_ARTIFACT_PATH}`,
    );
  }
  if (manifest.appId !== APP_ID) {
    throw new KaikeiWasmError("invalid-app-id", `appId ${String(manifest.appId)} !== ${APP_ID}`);
  }
  if (manifest.uiResourceUri !== UI_RESOURCE_URI) {
    throw new KaikeiWasmError(
      "invalid-manifest",
      `uiResourceUri ${String(manifest.uiResourceUri)} !== ${UI_RESOURCE_URI}`,
    );
  }
  if (!isTrimmedNonEmpty(manifest.appVersion)) {
    throw new KaikeiWasmError("invalid-manifest", "appVersion must be a non-empty trimmed string");
  }
  if (typeof manifest.sha256 !== "string" || !SHA256_HEX.test(manifest.sha256)) {
    throw new KaikeiWasmError("invalid-manifest", "sha256 must be 64 lowercase hex characters");
  }
  if (
    typeof manifest.byteLength !== "number" ||
    !Number.isSafeInteger(manifest.byteLength) ||
    manifest.byteLength <= 0
  ) {
    throw new KaikeiWasmError("invalid-manifest", "byteLength must be a positive safe integer");
  }
  if (!manifest.budgets || typeof manifest.budgets !== "object") {
    throw new KaikeiWasmError("invalid-manifest", "budgets must be an object");
  }
  if (
    typeof manifest.budgets.maxBytes !== "number" ||
    !Number.isSafeInteger(manifest.budgets.maxBytes) ||
    manifest.budgets.maxBytes <= 0
  ) {
    throw new KaikeiWasmError("invalid-manifest", "budgets.maxBytes must be a positive safe integer");
  }
  if (
    typeof manifest.budgets.maxMemoryPages !== "number" ||
    !Number.isSafeInteger(manifest.budgets.maxMemoryPages) ||
    manifest.budgets.maxMemoryPages < 0
  ) {
    throw new KaikeiWasmError("invalid-manifest", "budgets.maxMemoryPages must be a non-negative safe integer");
  }
  if (!Array.isArray(manifest.imports) || !Array.isArray(manifest.exports)) {
    throw new KaikeiWasmError("invalid-manifest", "imports and exports must be arrays");
  }
  const seenImports = new Set<string>();
  for (const entry of manifest.imports) {
    if (!isTrimmedNonEmpty(entry) || seenImports.has(entry)) {
      throw new KaikeiWasmError("invalid-manifest", "imports entries must be unique non-empty trimmed strings");
    }
    seenImports.add(entry);
  }
  const seenExports = new Set<string>();
  for (const entry of manifest.exports) {
    if (!isTrimmedNonEmpty(entry) || seenExports.has(entry)) {
      throw new KaikeiWasmError("invalid-manifest", "exports entries must be unique non-empty trimmed strings");
    }
    seenExports.add(entry);
  }
  if (manifest.legacyAppIds !== undefined) {
    if (!Array.isArray(manifest.legacyAppIds)) {
      throw new KaikeiWasmError("invalid-manifest", "legacyAppIds must be an array of non-empty strings");
    }
    const seen = new Set<string>();
    for (const entry of manifest.legacyAppIds) {
      if (!isTrimmedNonEmpty(entry)) {
        throw new KaikeiWasmError("invalid-manifest", "legacyAppIds entries must be non-empty trimmed strings");
      }
      if (entry === manifest.appId) {
        throw new KaikeiWasmError(
          "invalid-manifest",
          `legacyAppIds must not repeat canonical appId ${manifest.appId}`,
        );
      }
      if (seen.has(entry)) {
        throw new KaikeiWasmError("invalid-manifest", `duplicate legacyAppIds entry ${entry}`);
      }
      seen.add(entry);
    }
  }
}

type RawFn = (...args: (number | bigint)[]) => number | bigint;

export interface KaikeiRulesWasm {
  readonly manifest: KaikeiWasmManifest;
  readonly raw: Readonly<Record<string, RawFn>>;
  accountClassValid(classCode: number): boolean;
  normalSign(classCode: number): -1 | 0 | 1;
  accountNormalSideOk(classCode: number, normalSideCode: number): boolean;
  journalAmountValid(amountMinor: number | bigint): boolean;
  amountInBounds(amountMinor: number | bigint): boolean;
  journalLineFlags(debit: number | bigint, credit: number | bigint): number;
  journalTotalsFlags(
    lineCount: number,
    lineErrorMask: number,
    totalDebit: number | bigint,
    totalCredit: number | bigint,
  ): number;
  journalEntryBalanced(
    lineCount: number,
    lineErrorMask: number,
    totalDebit: number | bigint,
    totalCredit: number | bigint,
  ): boolean;
  journalImbalance(totalDebit: number | bigint, totalCredit: number | bigint): bigint;
  trialBalanceParity(
    totalDebit: number | bigint,
    totalCredit: number | bigint,
    unclassifiedCount: number,
  ): boolean;
  fiscalYearMatch(entryFiscalYear: number, ledgerFiscalYear: number, entryDateYyyymmdd: number): boolean;
  periodInRange(dateYyyymmdd: number, fromYyyymmdd: number, toYyyymmdd: number): boolean;
  journalStatusTransition(currentStatus: number, actionKind: number): number;
  approvalStatusTransition(
    currentStatus: number,
    actorIsHuman: boolean,
    makerIsSameHuman: boolean,
    requiresReauth: boolean,
    reauthVerified: boolean,
  ): number;
  nextSequence(storedSeq: number): number;
  consumptionRateBps(dateYyyymmdd: number, taxKindCode: number): number | null;
  deductionPercent(dateYyyymmdd: number, qualified: boolean): number;
  taxForBase(baseMinor: number | bigint, rateBps: number, mode: number, rounding: number): bigint;
  daysBetween(fromYyyymmdd: number, toYyyymmdd: number): number;
  agingBucket(dueYyyymmdd: number, asOfYyyymmdd: number): number;
  paymentKind(dueMinor: number | bigint, receivedMinor: number | bigint, maxFeeMinor: number | bigint): number;
  matchLevel(paymentKindCode: number, hasRef: boolean, nameMatchCode: number): number;
  registrationFormatOk(charCount: number, firstCodePoint: number, digitCount: number): boolean;
  isRegistrationNumber(value: string): boolean;
}

function toI32(value: number, label: string): number {
  if (!Number.isSafeInteger(value) || value < -2147483648 || value > 2147483647) {
    throw new KaikeiWasmError("i32-range", `${label} must fit signed i32, got ${String(value)}`);
  }
  return value;
}

function toI64(value: number | bigint, label: string): bigint {
  if (typeof value === "bigint") {
    if (value < I64_MIN || value > I64_MAX) {
      throw new KaikeiWasmError("i64-range", `${label} must fit signed i64, got ${value.toString()}`);
    }
    return value;
  }
  if (!Number.isSafeInteger(value)) {
    throw new KaikeiWasmError("unsafe-integer", `${label} must be a safe integer or bigint, got ${String(value)}`);
  }
  return BigInt(value);
}

const bit = (value: boolean): number => (value ? 1 : 0);

function snapshotBytes(bytes: Uint8Array | ArrayBuffer): Uint8Array<ArrayBuffer> {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const copy = new Uint8Array(view.byteLength);
  copy.set(view);
  return copy;
}

async function sha256Hex(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new KaikeiWasmError("no-crypto", "globalThis.crypto.subtle is required to verify the WASM artifact");
  }
  const digest = await subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Verify bytes against the manifest and instantiate the kernel.
 * Async because Web Crypto digest is async in both browsers and Node 22+.
 */
export async function loadKaikeiRulesWasm(
  bytes: Uint8Array | ArrayBuffer,
  manifest: KaikeiWasmManifest,
): Promise<KaikeiRulesWasm> {
  validateManifestIdentity(manifest);
  // Snapshot into a fresh ArrayBuffer-backed Uint8Array to prevent TOCTOU mutations.
  const data = snapshotBytes(bytes);
  if (data.byteLength > manifest.budgets.maxBytes || manifest.byteLength > manifest.budgets.maxBytes) {
    throw new KaikeiWasmError(
      "over-budget",
      `artifact ${data.byteLength} bytes (manifest ${manifest.byteLength}) exceeds budget ${manifest.budgets.maxBytes}`,
    );
  }
  if (data.byteLength !== manifest.byteLength) {
    throw new KaikeiWasmError("size-mismatch", `byteLength ${data.byteLength} !== manifest ${manifest.byteLength}`);
  }
  const digest = await sha256Hex(data);
  if (digest !== manifest.sha256) {
    throw new KaikeiWasmError("hash-mismatch", `sha256 ${digest} !== manifest ${manifest.sha256}`);
  }

  let mod: WebAssembly.Module;
  try {
    mod = new WebAssembly.Module(data);
  } catch (error) {
    throw new KaikeiWasmError(
      "compile-failed",
      `WebAssembly.Module failed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }

  const declaredImports = new Set<string>();
  for (const imp of WebAssembly.Module.imports(mod)) {
    const key = `${imp.module}.${imp.name}:${imp.kind}`;
    if (isWasiNamespace(imp.module)) {
      throw new KaikeiWasmError(
        "undeclared-import",
        `module imports ambient WASI symbol ${key}, forbidden under ${WASM_PROFILE}`,
      );
    }
    declaredImports.add(key);
    const allowed = manifest.imports.some((entry) => entry === key || entry === `${imp.module}.${imp.name}`);
    if (!allowed && manifest.imports.length === 0) {
      throw new KaikeiWasmError(
        "undeclared-import",
        `module imports ${key} but the manifest declares no imports (${WASM_PROFILE})`,
      );
    }
    if (!allowed) {
      throw new KaikeiWasmError("undeclared-import", `module imports ${key} which is not declared in the manifest`);
    }
  }
  for (const entry of manifest.imports) {
    const base = entry.replace(/:(function|memory|global|table)$/, "");
    if (![...declaredImports].some((d) => d === entry || d.startsWith(`${base}:`))) {
      throw new KaikeiWasmError("missing-import", `manifest declares import ${entry} but the module does not import it`);
    }
  }

  const exportKinds = new Map(WebAssembly.Module.exports(mod).map((e) => [e.name, e.kind]));
  for (const name of KAIKEI_REQUIRED_EXPORTS) {
    const kind = exportKinds.get(name);
    if (kind === undefined) {
      throw new KaikeiWasmError("missing-export", `module is missing required export ${name}`);
    }
    if (kind !== "function") {
      throw new KaikeiWasmError("missing-export", `required export ${name} has kind ${kind} (expected function)`);
    }
  }
  for (const name of manifest.exports) {
    const kind = exportKinds.get(name);
    if (kind === undefined) {
      throw new KaikeiWasmError("missing-export", `module is missing declared export ${name}`);
    }
    if (kind !== "function") {
      throw new KaikeiWasmError("missing-export", `declared export ${name} has kind ${kind} (expected function)`);
    }
  }

  const instance = new WebAssembly.Instance(mod, {});
  const memories = Object.values(instance.exports).filter(
    (value): value is WebAssembly.Memory => value instanceof WebAssembly.Memory,
  );
  const memoryPages = memories.reduce((sum, memory) => sum + memory.buffer.byteLength / WASM_PAGE_BYTES, 0);
  if (memoryPages > manifest.budgets.maxMemoryPages) {
    throw new KaikeiWasmError(
      "over-budget",
      `memory ${memoryPages} pages exceeds budget ${manifest.budgets.maxMemoryPages}`,
    );
  }

  const raw = instance.exports as unknown as Record<string, RawFn>;
  for (const name of KAIKEI_REQUIRED_EXPORTS) {
    if (typeof raw[name] !== "function") {
      throw new KaikeiWasmError("missing-export", `export ${name} is not a function`);
    }
  }

  return {
    manifest,
    raw,
    accountClassValid: (classCode) => Number(raw.account_class_valid(toI32(classCode, "classCode"))) !== 0,
    normalSign: (classCode) => Number(raw.normal_sign(toI32(classCode, "classCode"))) as -1 | 0 | 1,
    accountNormalSideOk: (classCode, normalSideCode) =>
      Number(raw.account_normal_side_ok(toI32(classCode, "classCode"), toI32(normalSideCode, "normalSideCode"))) !== 0,
    journalAmountValid: (amountMinor) => Number(raw.journal_amount_valid(toI64(amountMinor, "amountMinor"))) !== 0,
    amountInBounds: (amountMinor) => Number(raw.amount_in_bounds(toI64(amountMinor, "amountMinor"))) !== 0,
    journalLineFlags: (debit, credit) => Number(raw.journal_line_flags(toI64(debit, "debit"), toI64(credit, "credit"))),
    journalTotalsFlags: (lineCount, lineErrorMask, totalDebit, totalCredit) =>
      Number(
        raw.journal_totals_flags(
          toI32(lineCount, "lineCount"),
          toI32(lineErrorMask, "lineErrorMask"),
          toI64(totalDebit, "totalDebit"),
          toI64(totalCredit, "totalCredit"),
        ),
      ),
    journalEntryBalanced: (lineCount, lineErrorMask, totalDebit, totalCredit) =>
      Number(
        raw.journal_entry_balanced(
          toI32(lineCount, "lineCount"),
          toI32(lineErrorMask, "lineErrorMask"),
          toI64(totalDebit, "totalDebit"),
          toI64(totalCredit, "totalCredit"),
        ),
      ) !== 0,
    journalImbalance: (totalDebit, totalCredit) =>
      BigInt(raw.journal_imbalance(toI64(totalDebit, "totalDebit"), toI64(totalCredit, "totalCredit"))),
    trialBalanceParity: (totalDebit, totalCredit, unclassifiedCount) =>
      Number(
        raw.trial_balance_parity(
          toI64(totalDebit, "totalDebit"),
          toI64(totalCredit, "totalCredit"),
          toI32(unclassifiedCount, "unclassifiedCount"),
        ),
      ) !== 0,
    fiscalYearMatch: (entryFiscalYear, ledgerFiscalYear, entryDateYyyymmdd) =>
      Number(
        raw.fiscal_year_match(
          toI32(entryFiscalYear, "entryFiscalYear"),
          toI32(ledgerFiscalYear, "ledgerFiscalYear"),
          toI32(entryDateYyyymmdd, "entryDateYyyymmdd"),
        ),
      ) !== 0,
    periodInRange: (dateYyyymmdd, fromYyyymmdd, toYyyymmdd) =>
      Number(
        raw.period_in_range(
          toI32(dateYyyymmdd, "dateYyyymmdd"),
          toI32(fromYyyymmdd, "fromYyyymmdd"),
          toI32(toYyyymmdd, "toYyyymmdd"),
        ),
      ) !== 0,
    journalStatusTransition: (currentStatus, actionKind) =>
      Number(raw.journal_status_transition(toI32(currentStatus, "currentStatus"), toI32(actionKind, "actionKind"))),
    approvalStatusTransition: (currentStatus, actorIsHuman, makerIsSameHuman, requiresReauth, reauthVerified) =>
      Number(
        raw.approval_status_transition(
          toI32(currentStatus, "currentStatus"),
          bit(actorIsHuman),
          bit(makerIsSameHuman),
          bit(requiresReauth),
          bit(reauthVerified),
        ),
      ),
    nextSequence: (storedSeq) => Number(raw.next_sequence(toI32(storedSeq, "storedSeq"))),
    consumptionRateBps: (dateYyyymmdd, taxKindCode) => {
      const rate = Number(
        raw.consumption_rate_bps(toI32(dateYyyymmdd, "dateYyyymmdd"), toI32(taxKindCode, "taxKindCode")),
      );
      return rate < 0 ? null : rate;
    },
    deductionPercent: (dateYyyymmdd, qualified) =>
      Number(raw.deduction_percent(toI32(dateYyyymmdd, "dateYyyymmdd"), bit(qualified))),
    taxForBase: (baseMinor, rateBps, mode, rounding) =>
      BigInt(
        raw.tax_for_base(
          toI64(baseMinor, "baseMinor"),
          toI32(rateBps, "rateBps"),
          toI32(mode, "mode"),
          toI32(rounding, "rounding"),
        ),
      ),
    daysBetween: (fromYyyymmdd, toYyyymmdd) =>
      Number(raw.days_between(toI32(fromYyyymmdd, "fromYyyymmdd"), toI32(toYyyymmdd, "toYyyymmdd"))),
    agingBucket: (dueYyyymmdd, asOfYyyymmdd) =>
      Number(raw.aging_bucket(toI32(dueYyyymmdd, "dueYyyymmdd"), toI32(asOfYyyymmdd, "asOfYyyymmdd"))),
    paymentKind: (dueMinor, receivedMinor, maxFeeMinor) =>
      Number(
        raw.payment_kind(
          toI64(dueMinor, "dueMinor"),
          toI64(receivedMinor, "receivedMinor"),
          toI64(maxFeeMinor, "maxFeeMinor"),
        ),
      ),
    matchLevel: (paymentKindCode, hasRef, nameMatchCode) =>
      Number(
        raw.match_level(
          toI32(paymentKindCode, "paymentKindCode"),
          bit(hasRef),
          toI32(nameMatchCode, "nameMatchCode"),
        ),
      ),
    registrationFormatOk: (charCount, firstCodePoint, digitCount) =>
      Number(
        raw.registration_format_ok(
          toI32(charCount, "charCount"),
          toI32(firstCodePoint, "firstCodePoint"),
          toI32(digitCount, "digitCount"),
        ),
      ) !== 0,
    isRegistrationNumber: (value) => {
      const codes = [...value].map((c) => c.codePointAt(0) ?? -1);
      const digitCount = codes.slice(1).filter((c) => c >= 48 && c <= 57).length;
      return Number(raw.registration_format_ok(codes.length, codes[0] ?? -1, digitCount)) !== 0;
    },
  };
}
