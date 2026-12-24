/**
 * Accounting rules the Kaikei OSDK spec states. Each one mirrors a function in
 * src/kaikei/core.cljk (the implementation the aiueos guest is checked against)
 * and conformance/conformance.test.mts runs both over the same inputs, so this
 * file cannot drift from the implementation without the gate failing.
 */

/** kaikei.core/classes without :unclassified, in guest code order (1..14). */
export const ACCOUNT_CLASSES = [
  "current-asset",
  "non-current-asset",
  "deferred-asset",
  "current-liability",
  "non-current-liability",
  "equity",
  "revenue",
  "cost-of-sales",
  "operating-expense",
  "non-operating-income",
  "non-operating-expense",
  "extraordinary-gain",
  "extraordinary-loss",
  "income-tax",
] as const;
export type AccountClass = (typeof ACCOUNT_CLASSES)[number];
export type NormalSide = "debit" | "credit";

/** kaikei.core/normal-sign: 1 ⇒ debit, -1 ⇒ credit. */
export function normalSideOf(accountClass: AccountClass): NormalSide {
  const code = ACCOUNT_CLASSES.indexOf(accountClass) + 1;
  if (code <= 3) return "debit";
  if (code <= 6) return "credit";
  return code === 7 || code === 10 || code === 12 ? "credit" : "debit";
}

export const TAX_KINDS = ["standard", "reduced-food", "reduced-newspaper"] as const;
export type TaxKind = (typeof TAX_KINDS)[number];

/** "2025-05-01" or "20250501" → 20250501. */
export function yyyymmdd(date: string): number {
  const digits = date.replace(/-/g, "");
  if (!/^\d{8}$/.test(digits)) throw new Error(`INVALID_DATE: ${date}`);
  return Number(digits);
}

/**
 * kaikei.core/consumption-rate in basis points; null where the implementation
 * answers -1 (before 2014-04-01, and food from 2027-04-01 while the rate is
 * still a bill).
 */
export function consumptionRateBps(date: number, kind: TaxKind): number | null {
  if (date < 20140401) return null;
  if (date < 20191001) return 800;
  if (kind === "standard") return 1000;
  if (kind === "reduced-newspaper") return 800;
  if (date < 20270401) return 800;
  return null;
}

/** kaikei.core/registration-format?: "T" + 13 ASCII digits. */
export function isRegistrationNumber(value: string): boolean {
  const codes = [...value].map((c) => c.codePointAt(0)!);
  return codes.length === 14 && codes[0] === 84 && codes.slice(1).every((c) => c >= 48 && c <= 57);
}

/** kaikei.core/deduction-percent (input-tax credit transitional measure). */
export function deductionPercent(date: number, qualified: boolean): number {
  if (qualified) return 100;
  if (date < 20231001) return 100;
  if (date < 20261001) return 80;
  if (date < 20281001) return 70;
  if (date < 20301001) return 50;
  if (date < 20311001) return 30;
  return 0;
}

/** A single debit/credit pair is valid when kaikei.core/validate-entry [a 0 0 a] is 0. */
export function journalAmountValid(amountMinor: number): boolean {
  return Number.isInteger(amountMinor) && amountMinor > 0;
}
