/**
 * Kaikei spec ⇔ implementation conformance.
 *
 * Spec: the OSDK ontology (../ontology.json from ../ontology.mts) and the rules
 * the domain engine enforces (../kaikei-rules.mts). Implementation:
 * src/kaikei/core.cljk, run as-is by extract.cljs. Every rule is evaluated on
 * both sides over the same inputs — boundary dates, edge-case strings, every
 * class — and must give the same answer.
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import {
  ACCOUNT_CLASSES,
  TAX_KINDS,
  consumptionRateBps,
  deductionPercent,
  isRegistrationNumber,
  journalAmountValid,
  normalSideOf,
} from "../kaikei-rules.mts";

type Call = [string, ...unknown[]];
const dir = import.meta.dirname;
const root = join(dir, "..", "..");

function runImplementation(defs: string[], calls: Call[]): { defs: Record<string, unknown>; calls: unknown[] } {
  const nbb = join(dir, "..", "node_modules", ".bin", "nbb");
  const out = execFileSync(nbb, ["extract.cljs", JSON.stringify({ root, defs, calls })], {
    cwd: dir,
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  });
  return JSON.parse(out);
}

/** Each date boundary in the implementation, with the day before and after. */
const BOUNDARIES = [20140401, 20191001, 20231001, 20261001, 20270401, 20281001, 20301001, 20311001];
const civil = (n: number) => new Date(Date.UTC(Math.floor(n / 10000), Math.floor(n / 100) % 100 - 1, n % 100));
const toNum = (d: Date) => d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
const DATES = BOUNDARIES.flatMap((b) => [-1, 0, 1].map((k) => toNum(new Date(civil(b).getTime() + k * 86_400_000))));
const codes = (s: string) => [...s].map((c) => c.codePointAt(0)!);
const REGISTRATION_SAMPLES = [
  "T1234567890123",
  "T123456789012",
  "T12345678901234",
  "t1234567890123",
  "1234567890123T",
  "T123456789012a",
  "T１２３４５６７８９０１２３",
  "",
  "T 234567890123",
];
const AMOUNTS = [-1, 0, 1, 11000, 900000000000000];

const impl = runImplementation(
  ["classes"],
  [
    ...ACCOUNT_CLASSES.map((_, i) => ["normal-sign", i + 1] as Call),
    ...DATES.flatMap((d) => TAX_KINDS.map((_, kind) => ["consumption-rate", d, kind] as Call)),
    ...REGISTRATION_SAMPLES.map((s) => ["registration-format?", codes(s)] as Call),
    ...DATES.flatMap((d) => [0, 1].map((q) => ["deduction-percent", d, q] as Call)),
    ...AMOUNTS.map((a) => ["validate-entry", [a, 0, 0, a]] as Call),
  ],
);
let cursor = 0;
const next = (n: number) => impl.calls.slice(cursor, (cursor += n));
const normalSigns = next(ACCOUNT_CLASSES.length);
const rates = next(DATES.length * TAX_KINDS.length);
const registrations = next(REGISTRATION_SAMPLES.length);
const deductions = next(DATES.length * 2);
const entryChecks = next(AMOUNTS.length);
assert.equal(cursor, impl.calls.length);

test("account classes are kaikei.core/classes, in guest code order", () => {
  assert.deepEqual([...ACCOUNT_CLASSES], (impl.defs.classes as string[]).filter((c) => c !== "unclassified"));
});

test("the ontology's create-kaikei-account accepts exactly those classes", async () => {
  const ir = JSON.parse(await readFile(join(dir, "..", "ontology.json"), "utf8"));
  const action = Object.values(ir.ontology.actionTypes as Record<string, any>).find(
    (a) => a.actionType.metadata.apiName === "create-kaikei-account",
  ).actionType;
  const allowed = (name: string) =>
    action.actionTypeLogic.validation.parameterValidations[name].defaultValidation.validation.allowedValues.oneOf.oneOf.labelledValues.map(
      (l: any) => l.value.string,
    );
  assert.deepEqual(allowed("category"), [...ACCOUNT_CLASSES]);
  assert.deepEqual(allowed("normalSide"), ["debit", "credit"]);
});

test("normalSideOf = kaikei.core/normal-sign for every class", () => {
  ACCOUNT_CLASSES.forEach((c, i) => {
    assert.equal(normalSideOf(c), normalSigns[i] === 1 ? "debit" : "credit", c);
  });
});

test("consumptionRateBps = kaikei.core/consumption-rate around every boundary", () => {
  let i = 0;
  for (const d of DATES) {
    for (const kind of TAX_KINDS) {
      const expected = rates[i++] as number;
      assert.equal(consumptionRateBps(d, kind), expected === -1 ? null : expected, `${d} ${kind}`);
    }
  }
});

test("isRegistrationNumber = kaikei.core/registration-format?", () => {
  REGISTRATION_SAMPLES.forEach((s, i) => assert.equal(isRegistrationNumber(s), registrations[i] === 1, JSON.stringify(s)));
});

test("deductionPercent = kaikei.core/deduction-percent around every boundary", () => {
  let i = 0;
  for (const d of DATES) {
    for (const q of [false, true]) assert.equal(deductionPercent(d, q), deductions[i++], `${d} qualified=${q}`);
  }
});

test("journalAmountValid = (kaikei.core/validate-entry [a 0 0 a]) is 0", () => {
  AMOUNTS.forEach((a, i) => assert.equal(journalAmountValid(a), entryChecks[i] === 0, String(a)));
});

test("coverage report", () => {
  console.log(`# conformance: ${impl.calls.length} implementation calls compared across 6 rules and the account-class enum`);
});
