// AWAI-4770: restricted-wasm-v1 kernel parity + fail-closed loader tests.
//
// The Rust kernel in wasm/kaikei-rules is a pure zero-dependency no_std mirror
// of semantic/model/kaikei-rules.mts (and the scalar invariants from
// aiueos/kaikei_journal.cljk, src/kaikei/core.cljk, and semantic/session.mts).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  ACCOUNT_CLASSES,
  APPROVAL_STATUS,
  I64_MAX,
  I64_MIN,
  JOURNAL_ACTION,
  JOURNAL_ERROR_BITS,
  JOURNAL_STATUS,
  MAX_AMOUNT_MINOR_BIGINT,
  MAX_SEQUENCE,
  TAX_KINDS,
  accountClassValid,
  accountNormalSideOk,
  agingBucket,
  amountInBounds,
  approvalStatusTransition,
  consumptionRateBps,
  daysBetween,
  deductionPercent,
  fiscalYearMatch,
  isRegistrationNumber,
  journalAmountValid,
  journalAmountValidI64,
  journalEntryBalanced,
  journalImbalance,
  journalLineFlags,
  journalStatusTransition,
  journalTotalsFlags,
  matchLevel,
  nextSequence,
  normalSideOf,
  normalSign,
  paymentKind,
  periodInRange,
  registrationFormatOk,
  taxForBase,
  taxKindCode,
  trialBalanceParity,
} from "../semantic/model/kaikei-rules.mts";
import {
  KAIKEI_REQUIRED_EXPORTS,
  KaikeiWasmError,
  loadKaikeiRulesWasm,
  matchesKaikeiAppId,
} from "../osdk/kaikei-rules-wasm.mts";
import {
  APP_ID,
  LEGACY_APP_IDS,
  PARITY_SOURCE,
  UI_RESOURCE_URI,
  WASM_ARTIFACT_PATH,
  WASM_PROFILE,
  WASM_SCHEMA,
  WASM_TARGET,
  verifyManifest,
  type KaikeiWasmManifest,
} from "../scripts/kaikei-wasm.mts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const artifact = readFileSync(resolve(root, WASM_ARTIFACT_PATH));
const manifest = JSON.parse(readFileSync(resolve(root, "operations/wasm-manifest.json"), "utf8")) as KaikeiWasmManifest;

async function digestHex(bytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", copy);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

test("manifest matches the checked-in artifact (wasm:verify semantics)", () => {
  assert.deepEqual(verifyManifest(artifact, manifest), []);
  assert.equal(manifest.schema, WASM_SCHEMA);
  assert.equal(manifest.appId, APP_ID);
  assert.deepEqual(manifest.legacyAppIds, [...LEGACY_APP_IDS]);
  assert.equal(manifest.profile, WASM_PROFILE);
  assert.equal(manifest.target, WASM_TARGET);
  assert.equal(manifest.artifactPath, WASM_ARTIFACT_PATH);
  assert.deepEqual(manifest.imports, []);
  assert.equal(manifest.uiResourceUri, UI_RESOURCE_URI);
  assert.equal(manifest.paritySource, PARITY_SOURCE);
  assert.equal(manifest.byteLength, artifact.byteLength);
  assert.ok(manifest.byteLength <= manifest.budgets.maxBytes);

  assert.equal(matchesKaikeiAppId("network.awai.kaikei", manifest), true);
  assert.equal(matchesKaikeiAppId("network.itonami.kaikei", manifest), true);
  assert.equal(matchesKaikeiAppId("dapp:kaikei", manifest), false);
  assert.equal(matchesKaikeiAppId("cloud-itonami/app-itonami-kaikei", manifest), false);
  assert.equal(matchesKaikeiAppId("did:web:kaikei.etzhayyim.com", manifest), false);

  const tampered = new Uint8Array(artifact);
  tampered[0] ^= 0xff;
  assert.ok(verifyManifest(tampered, manifest).some((p) => p.includes("sha256")));

  const truncated = artifact.subarray(0, artifact.length - 1);
  assert.ok(verifyManifest(truncated, manifest).some((p) => p.includes("byteLength mismatch")));

  const downgraded = {
    ...manifest,
    imports: ["env.seeded:function"],
    budgets: { maxBytes: 10, maxMemoryPages: 1 },
  };
  const problems = verifyManifest(artifact, downgraded);
  assert.ok(problems.some((p) => p.includes("imports")));
  assert.ok(problems.some((p) => p.includes("budget")));

  assert.ok(
    verifyManifest(artifact, { ...manifest, appId: "network.itonami.kaikei" } as unknown as KaikeiWasmManifest).some(
      (p) => p.includes("appId mismatch"),
    ),
  );
  assert.ok(
    verifyManifest(artifact, { ...manifest, uiResourceUri: "ui://kaikei/taxreturn.html" } as unknown as KaikeiWasmManifest).some(
      (p) => p.includes("uiResourceUri mismatch"),
    ),
  );
  assert.ok(
    verifyManifest(artifact, { ...manifest, legacyAppIds: ["network.awai.kaikei"] } as unknown as KaikeiWasmManifest).some(
      (p) => p.includes("legacyAppIds"),
    ),
  );
  assert.ok(
    verifyManifest(artifact, { ...manifest, schema: "wrong.schema.v0" } as unknown as KaikeiWasmManifest).some(
      (p) => p.includes("schema mismatch"),
    ),
  );
  assert.ok(
    verifyManifest(artifact, { ...manifest, profile: "unrestricted-v0" } as unknown as KaikeiWasmManifest).some(
      (p) => p.includes("profile mismatch"),
    ),
  );
});

test("kernel module has zero imports, exact 23 function exports, and fits memory budget", () => {
  const source = new Uint8Array(artifact.byteLength);
  source.set(artifact);
  const mod = new WebAssembly.Module(source);
  assert.equal(WebAssembly.Module.imports(mod).length, 0);

  const exported = WebAssembly.Module.exports(mod);
  const exportedFuncs = exported.filter((e) => e.kind === "function").map((e) => e.name);
  assert.deepEqual([...exportedFuncs].sort(), [...KAIKEI_REQUIRED_EXPORTS].sort());
  assert.deepEqual([...manifest.exports].sort(), [...KAIKEI_REQUIRED_EXPORTS].sort());
  assert.equal(KAIKEI_REQUIRED_EXPORTS.length, 23);

  const instance = new WebAssembly.Instance(mod, {});
  const memories = Object.values(instance.exports).filter(
    (value): value is WebAssembly.Memory => value instanceof WebAssembly.Memory,
  );
  const pages = memories.reduce((sum, m) => sum + m.buffer.byteLength / 65536, 0);
  assert.ok(pages <= manifest.budgets.maxMemoryPages, `memory pages ${pages} > ${manifest.budgets.maxMemoryPages}`);
});

test("browser loader, schema, and parity source stay free of Node-only imports", () => {
  for (const rel of [
    "osdk/kaikei-rules-wasm.mts",
    "scripts/kaikei-wasm-schema.mts",
    "semantic/model/kaikei-rules.mts",
  ]) {
    const src = readFileSync(resolve(root, rel), "utf8");
    assert.doesNotMatch(src, /from\s+["']node:/, `${rel} must not import node: modules`);
  }
});

test("TS/WASM parity: account classes, normal sides, amounts, journal validation, and trial balance", async () => {
  const wasm = await loadKaikeiRulesWasm(artifact, manifest);

  for (let c = -1; c <= 16; c += 1) {
    assert.equal(wasm.accountClassValid(c), accountClassValid(c), `accountClassValid(${c})`);
    assert.equal(wasm.normalSign(c), normalSign(c), `normalSign(${c})`);
    for (const side of [-1, 0, 1]) {
      assert.equal(wasm.accountNormalSideOk(c, side), accountNormalSideOk(c, side), `accountNormalSideOk(${c},${side})`);
    }
  }
  ACCOUNT_CLASSES.forEach((cls, idx) => {
    const code = idx + 1;
    const expectedSide = normalSideOf(cls) === "debit" ? 1 : -1;
    assert.equal(wasm.normalSign(code), expectedSide, `normalSideOf(${cls})`);
    assert.equal(wasm.accountNormalSideOk(code, expectedSide), true);
    assert.equal(wasm.accountNormalSideOk(code, -expectedSide), false);
  });

  for (const amount of [
    -1,
    0,
    1,
    1000,
    MAX_AMOUNT_MINOR_BIGINT,
    MAX_AMOUNT_MINOR_BIGINT + 1n,
    -MAX_AMOUNT_MINOR_BIGINT,
    -MAX_AMOUNT_MINOR_BIGINT - 1n,
    I64_MIN,
    I64_MAX,
  ]) {
    assert.equal(wasm.journalAmountValid(amount), journalAmountValidI64(amount), `journalAmountValid(${amount})`);
    assert.equal(wasm.amountInBounds(amount), amountInBounds(amount), `amountInBounds(${amount})`);
    if (typeof amount === "number") {
      assert.equal(wasm.journalAmountValid(amount), journalAmountValid(amount), `journalAmountValid(num:${amount})`);
    }
  }

  const linePairs: Array<[number | bigint, number | bigint]> = [
    [100, 0],
    [0, 100],
    [-1, 0],
    [0, -1],
    [0, 0],
    [50, 100],
    [9_007_199_254_740_993n, 0n],
    [0n, -9_007_199_254_740_993n],
  ];
  for (const [d, c] of linePairs) {
    assert.equal(wasm.journalLineFlags(d, c), journalLineFlags(d, c), `journalLineFlags(${d},${c})`);
  }

  const totalsCases: Array<[number, number, number | bigint, number | bigint]> = [
    [0, 0, 0, 0],
    [-1, 0, 0, 0],
    [2, 0, 100, 100],
    [2, JOURNAL_ERROR_BITS.oddBuffer, 100, 90],
    [2, JOURNAL_ERROR_BITS.zeroLine, 100, 100],
    [2, JOURNAL_ERROR_BITS.bothSides, 100, 90],
    [2, 0, -1, -1],
    [2, 0, 9_007_199_254_740_993n, 9_007_199_254_740_993n],
    [2, 0, 9_007_199_254_740_993n, 9_007_199_254_740_992n],
    [2, 0, I64_MAX, -10n],
    [2, 0, I64_MIN, 10n],
  ];
  for (const [count, mask, d, c] of totalsCases) {
    assert.equal(wasm.journalTotalsFlags(count, mask, d, c), journalTotalsFlags(count, mask, d, c));
    assert.equal(wasm.journalEntryBalanced(count, mask, d, c), journalEntryBalanced(count, mask, d, c));
    assert.equal(wasm.journalImbalance(d, c), journalImbalance(d, c));
  }

  for (const [d, c, u] of [
    [0, 0, 0],
    [1000, 1000, 0],
    [1000, 1000, 1],
    [1000, 999, 0],
    [-1, -1, 0],
    [9_007_199_254_740_993n, 9_007_199_254_740_993n, 0],
    [9_007_199_254_740_993n, 9_007_199_254_740_992n, 0],
  ] as const) {
    assert.equal(wasm.trialBalanceParity(d, c, u), trialBalanceParity(d, c, u));
  }
});

test("TS/WASM parity: fiscal year, period range, status transitions, and sequence", async () => {
  const wasm = await loadKaikeiRulesWasm(artifact, manifest);

  for (const [efy, lfy, dt] of [
    [2025, 2025, 20250501],
    [2024, 2024, 20240229],
    [2000, 2000, 20000229],
    [2023, 2023, 20230229],
    [2100, 2100, 21000229],
    [2026, 2025, 20250501],
    [1899, 1899, 18990501],
    [10000, 10000, 99991231],
    [2025, 2025, 20250010],
    [2025, 2025, 20251301],
    [2025, 2025, 20250431],
    [2025, 2025, -20250501],
  ] as const) {
    assert.equal(wasm.fiscalYearMatch(efy, lfy, dt), fiscalYearMatch(efy, lfy, dt), `fiscalYearMatch(${efy},${lfy},${dt})`);
  }

  for (const [d, from, to] of [
    [20260401, 20260401, 20270331],
    [20270331, 20260401, 20270331],
    [20260331, 20260401, 20270331],
    [20260501, 0, 99991231],
    [20260501, 20270331, 20260401],
    [0, -1, 10],
  ] as const) {
    assert.equal(wasm.periodInRange(d, from, to), periodInRange(d, from, to), `periodInRange(${d},${from},${to})`);
  }

  // Full 4x3 matrix + out-of-range codes (AWAI-4171 append-only posted entries).
  for (const status of [JOURNAL_STATUS.draft, JOURNAL_STATUS.posted, JOURNAL_STATUS.reversed, JOURNAL_STATUS.reversal, 9]) {
    for (const action of [JOURNAL_ACTION.post, JOURNAL_ACTION.reverse, JOURNAL_ACTION.delete, 9]) {
      assert.equal(
        wasm.journalStatusTransition(status, action),
        journalStatusTransition(status, action),
        `journalStatusTransition(${status},${action})`,
      );
    }
  }
  assert.equal(wasm.journalStatusTransition(JOURNAL_STATUS.posted, JOURNAL_ACTION.delete), 1);
  assert.equal(wasm.journalStatusTransition(JOURNAL_STATUS.reversed, JOURNAL_ACTION.delete), 1);
  assert.equal(wasm.journalStatusTransition(JOURNAL_STATUS.reversal, JOURNAL_ACTION.delete), 1);

  for (const status of [
    APPROVAL_STATUS.pending,
    APPROVAL_STATUS.grantedConsumed,
    APPROVAL_STATUS.cancelled,
    APPROVAL_STATUS.rejected,
  ]) {
    for (const human of [false, true]) {
      for (const sameMaker of [false, true]) {
        for (const reqReauth of [false, true]) {
          for (const verified of [false, true]) {
            assert.equal(
              wasm.approvalStatusTransition(status, human, sameMaker, reqReauth, verified),
              approvalStatusTransition(status, human, sameMaker, reqReauth, verified),
            );
          }
        }
      }
    }
  }

  for (const s of [-2147483648, -1, 0, 1, 41, 2147483646, MAX_SEQUENCE]) {
    assert.equal(wasm.nextSequence(s), nextSequence(s), `nextSequence(${s})`);
  }
  assert.equal(wasm.nextSequence(MAX_SEQUENCE), MAX_SEQUENCE);
});

test("TS/WASM parity: tax, registration number, dates, aging, and reconciliation", async () => {
  const wasm = await loadKaikeiRulesWasm(artifact, manifest);

  const taxDates = [20140331, 20140401, 20190930, 20191001, 20270331, 20270401];
  for (const date of taxDates) {
    for (const kind of TAX_KINDS) {
      assert.equal(wasm.consumptionRateBps(date, taxKindCode(kind)), consumptionRateBps(date, kind), `rate(${date},${kind})`);
    }
    assert.equal(wasm.consumptionRateBps(date, 3), null);
    assert.equal(wasm.consumptionRateBps(date, -1), null);
  }

  for (const [date, qualified] of [
    [20261022, true],
    [20230930, false],
    [20231001, false],
    [20260930, false],
    [20261001, false],
    [20281001, false],
    [20301001, false],
    [20311001, false],
  ] as const) {
    assert.equal(wasm.deductionPercent(date, qualified), deductionPercent(date, qualified));
  }

  const taxCases: Array<[number | bigint, number, number, number]> = [
    [83333, 1000, 0, 0],
    [83333, 1000, 0, 1],
    [83333, 1000, 0, 2],
    [12345, 800, 0, 0],
    [12345, 800, 0, 1],
    [83333, 1000, 2, 0],
    [60000, 1000, 1, 0],
    [40000, 800, 1, 0],
    [1000, 1000, 1, 0],
    [1000, 1000, 1, 1],
    [7630, 1500, 0, 1],
    [-100, 1000, 1, 0],
    [900_000_000_000_000n, 1000, 1, 0],
    [900_000_000_000_000n, 1000, 1, 1],
    [I64_MIN, 10000, 0, 0],
    [I64_MAX, 10000, 0, 0],
    [1000, 0, 0, 0],
    [1000, 10001, 0, 0],
    [1000, 1000, 3, 0],
    [1000, 1000, 0, 3],
  ];
  for (const [base, rate, mode, rounding] of taxCases) {
    assert.equal(wasm.taxForBase(base, rate, mode, rounding), taxForBase(base, rate, mode, rounding), `tax(${base},${rate},${mode},${rounding})`);
  }

  for (const reg of [
    "T1234567890123",
    "t1234567890123",
    "T123456789012",
    "T123456789012A",
    "T12345678901234",
    "",
  ]) {
    assert.equal(wasm.isRegistrationNumber(reg), isRegistrationNumber(reg), `reg(${reg})`);
  }
  assert.equal(wasm.registrationFormatOk(14, 84, 13), registrationFormatOk(14, 84, 13));
  assert.equal(wasm.registrationFormatOk(14, 116, 13), registrationFormatOk(14, 116, 13));

  for (const [from, to] of [
    [19700101, 20261023],
    [20260101, 20261231],
    [20240228, 20240301],
    [20230228, 20230301],
    [20000228, 20000301],
    [21000228, 21000301],
    [19700101, 16000301],
    [19700101, 99991231],
    [20261023, 20261023],
  ] as const) {
    assert.equal(wasm.daysBetween(from, to), daysBetween(from, to), `daysBetween(${from},${to})`);
  }

  for (const [due, asOf] of [
    [20261031, 20261031],
    [20261031, 20261001],
    [20261031, 20261101],
    [20261031, 20261130],
    [20261031, 20261201],
    [20261031, 20261230],
    [20261031, 20261231],
    [20261031, 20270129],
    [20261031, 20270130],
  ] as const) {
    assert.equal(wasm.agingBucket(due, asOf), agingBucket(due, asOf), `agingBucket(${due},${asOf})`);
  }

  for (const [due, recv, fee] of [
    [0, 100, 500],
    [1000, 0, 500],
    [1000, 1000, 500],
    [1000, 600, 440],
    [1000, 500, 440],
    [1000, 1200, 500],
    [9_007_199_254_740_993n, 9_007_199_254_740_993n, 0n],
    [I64_MIN, 1n, 0n],
  ] as const) {
    assert.equal(wasm.paymentKind(due, recv, fee), paymentKind(due, recv, fee));
  }

  for (const kind of [0, 1, 2, 3, 4, 5]) {
    for (const hasRef of [false, true]) {
      for (const nameCode of [0, 1, 2, 3]) {
        assert.equal(wasm.matchLevel(kind, hasRef, nameCode), matchLevel(kind, hasRef, nameCode));
      }
    }
  }
});

test("loader wrappers reject unsafe integers and out-of-range i32/i64 arguments", async () => {
  const wasm = await loadKaikeiRulesWasm(artifact, manifest);
  assert.throws(() => wasm.journalAmountValid(Number.NaN), (e: unknown) => e instanceof KaikeiWasmError && e.code === "unsafe-integer");
  assert.throws(() => wasm.journalAmountValid(1.5), (e: unknown) => e instanceof KaikeiWasmError && e.code === "unsafe-integer");
  assert.throws(
    () => wasm.journalAmountValid(Number.MAX_SAFE_INTEGER + 1),
    (e: unknown) => e instanceof KaikeiWasmError && e.code === "unsafe-integer",
  );
  assert.throws(() => wasm.journalAmountValid(I64_MAX + 1n), (e: unknown) => e instanceof KaikeiWasmError && e.code === "i64-range");
  assert.throws(() => wasm.journalAmountValid(I64_MIN - 1n), (e: unknown) => e instanceof KaikeiWasmError && e.code === "i64-range");
  assert.throws(() => wasm.accountClassValid(2147483648), (e: unknown) => e instanceof KaikeiWasmError && e.code === "i32-range");
});

test("loader fails closed on tampered bytes, wrong size, over-budget, identity mismatch, undeclared imports, and missing exports", async () => {
  const tampered = new Uint8Array(artifact);
  tampered[tampered.length - 1] ^= 0xff;
  await assert.rejects(
    loadKaikeiRulesWasm(tampered, manifest),
    (e: unknown) => e instanceof KaikeiWasmError && e.code === "hash-mismatch",
  );
  await assert.rejects(
    loadKaikeiRulesWasm(artifact.subarray(0, artifact.length - 1), manifest),
    (e: unknown) => e instanceof KaikeiWasmError && e.code === "size-mismatch",
  );
  await assert.rejects(
    loadKaikeiRulesWasm(artifact, { ...manifest, budgets: { maxBytes: 10, maxMemoryPages: 1 } }),
    (e: unknown) => e instanceof KaikeiWasmError && e.code === "over-budget",
  );
  await assert.rejects(
    loadKaikeiRulesWasm(artifact, { ...manifest, budgets: { maxBytes: 65536, maxMemoryPages: 0 } }),
    (e: unknown) => e instanceof KaikeiWasmError && e.code === "over-budget",
  );
  await assert.rejects(
    loadKaikeiRulesWasm(artifact, { ...manifest, sha256: "0".repeat(64) }),
    (e: unknown) => e instanceof KaikeiWasmError && e.code === "hash-mismatch",
  );
  await assert.rejects(
    loadKaikeiRulesWasm(artifact, { ...manifest, appId: "network.itonami.kaikei" } as unknown as KaikeiWasmManifest),
    (e: unknown) => e instanceof KaikeiWasmError && e.code === "invalid-app-id",
  );
  await assert.rejects(
    loadKaikeiRulesWasm(artifact, { ...manifest, uiResourceUri: "ui://kaikei/taxreturn.html" } as unknown as KaikeiWasmManifest),
    (e: unknown) => e instanceof KaikeiWasmError && e.code === "invalid-manifest",
  );
  await assert.rejects(
    loadKaikeiRulesWasm(artifact, { ...manifest, legacyAppIds: ["network.awai.kaikei"] } as unknown as KaikeiWasmManifest),
    (e: unknown) => e instanceof KaikeiWasmError && e.code === "invalid-manifest",
  );

  // Module importing env.seeded must be rejected under imports=[].
  const withEnvImport = new Uint8Array([
    0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
    0x01, 0x07, 0x01, 0x60, 0x02, 0x7e, 0x7e, 0x01, 0x7f,
    0x02, 0x0e, 0x01, 0x03, 0x65, 0x6e, 0x76, 0x06, 0x73, 0x65, 0x65, 0x64, 0x65, 0x64, 0x00, 0x00,
    0x03, 0x02, 0x01, 0x00,
    0x0a, 0x09, 0x01, 0x07, 0x00, 0x20, 0x00, 0x20, 0x01, 0x51, 0x0b,
  ]);
  await assert.rejects(
    loadKaikeiRulesWasm(withEnvImport, {
      ...manifest,
      byteLength: withEnvImport.byteLength,
      sha256: await digestHex(withEnvImport),
    }),
    (e: unknown) => e instanceof KaikeiWasmError && e.code === "undeclared-import",
  );

  // Module importing wasi_snapshot_preview1.fd_write must be rejected as undeclared ambient WASI import.
  const enc = new TextEncoder();
  const modName = enc.encode("wasi_snapshot_preview1");
  const fnName = enc.encode("fd_write");
  const importEntryLen = 1 + modName.length + 1 + fnName.length + 2;
  const withWasiImport = new Uint8Array([
    0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
    0x01, 0x04, 0x01, 0x60, 0x00, 0x00,
    0x02, 1 + importEntryLen, 0x01,
    modName.length, ...modName,
    fnName.length, ...fnName,
    0x00, 0x00,
  ]);
  await assert.rejects(
    loadKaikeiRulesWasm(withWasiImport, {
      ...manifest,
      byteLength: withWasiImport.byteLength,
      sha256: await digestHex(withWasiImport),
    }),
    (e: unknown) => e instanceof KaikeiWasmError && e.code === "undeclared-import",
  );

  // Empty valid WASM module missing required kernel exports.
  const empty = new Uint8Array([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00]);
  await assert.rejects(
    loadKaikeiRulesWasm(empty, {
      ...manifest,
      byteLength: empty.byteLength,
      sha256: await digestHex(empty),
    }),
    (e: unknown) => e instanceof KaikeiWasmError && e.code === "missing-export",
  );
});
