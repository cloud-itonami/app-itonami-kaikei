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

// ---------------------------------------------------------------------------
// Restricted-WASM-v1 parity surface (AWAI-4770).
// Pure, zero-import, erasable TypeScript mirroring wasm/kaikei-rules/src/lib.rs
// and the scalar invariants in aiueos/kaikei_journal.cljk / src/kaikei/core.cljk
// / semantic/session.mts.
// ---------------------------------------------------------------------------

export const MAX_AMOUNT_MINOR = 900_000_000_000_000 as const;
export const MAX_AMOUNT_MINOR_BIGINT = 900_000_000_000_000n as const;
export const MAX_SEQUENCE = 2147483647 as const;
export const I64_MIN = -(1n << 63n);
export const I64_MAX = (1n << 63n) - 1n;

export const NORMAL_SIDE_CODE = {
  debit: 1,
  credit: -1,
} as const;

export const JOURNAL_ERROR_BITS = {
  empty: 1,
  oddBuffer: 2,
  negative: 4,
  zeroLine: 8,
  bothSides: 16,
  unbalanced: 32,
} as const;

export const JOURNAL_STATUS = {
  draft: 0,
  posted: 1,
  reversed: 2,
  reversal: 3,
} as const;

export const JOURNAL_ACTION = {
  post: 0,
  reverse: 1,
  delete: 2,
} as const;

export const JOURNAL_TRANSITION = {
  proceed: 0,
  deleteForbidden: 1,
  alreadyReversed: 2,
  invalidTransition: 3,
} as const;

export const APPROVAL_STATUS = {
  pending: 0,
  grantedConsumed: 1,
  cancelled: 2,
  rejected: 3,
} as const;

export const APPROVAL_TRANSITION = {
  proceed: 0,
  humanApprovalRequired: 1,
  approvalNotPending: 2,
  reauthRequired: 3,
  makerApproverSeparation: 4,
} as const;

export const TAX_MODE = {
  excluded: 0,
  included: 1,
  none: 2,
} as const;

export const TAX_ROUNDING = {
  floor: 0,
  halfUp: 1,
  ceil: 2,
} as const;

export const PAYMENT_KIND = {
  none: 0,
  exact: 1,
  feeShort: 2,
  partial: 3,
  overpaid: 4,
} as const;

function toExactBigInt(value: number | bigint, label: string): bigint {
  if (typeof value === "bigint") {
    if (value < I64_MIN || value > I64_MAX) {
      throw new RangeError(`${label} out of signed i64 range: ${value}`);
    }
    return value;
  }
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`${label} must be a safe integer or bigint: ${value}`);
  }
  return BigInt(value);
}

function clampI64(value: bigint): bigint {
  if (value < I64_MIN) return I64_MIN;
  if (value > I64_MAX) return I64_MAX;
  return value;
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  if (month === 4 || month === 6 || month === 9 || month === 11) return 30;
  return 31;
}

export function isValidYyyymmdd(date: number): boolean {
  if (!Number.isInteger(date) || date <= 0) return false;
  const year = Math.trunc(date / 10000);
  const month = Math.trunc(date / 100) % 100;
  const day = date % 100;
  return year >= 1 && year <= 9999 && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month);
}

export function accountClassCode(accountClass: AccountClass): number {
  return ACCOUNT_CLASSES.indexOf(accountClass) + 1;
}

export function taxKindCode(kind: TaxKind): 0 | 1 | 2 {
  if (kind === "standard") return 0;
  if (kind === "reduced-food") return 1;
  return 2;
}

/** kaikei.core/class-valid?: 1..=14. */
export function accountClassValid(classCode: number): boolean {
  return Number.isInteger(classCode) && classCode >= 1 && classCode <= 14;
}

/** kaikei.core/normal-sign: 1 debit, -1 credit, 0 unclassified/invalid. */
export function normalSign(classCode: number): -1 | 0 | 1 {
  if (!accountClassValid(classCode)) return 0;
  if (classCode <= 3) return 1;
  if (classCode <= 6) return -1;
  return classCode === 7 || classCode === 10 || classCode === 12 ? -1 : 1;
}

export function accountNormalSideOk(classCode: number, normalSideCode: number): boolean {
  return accountClassValid(classCode) && normalSign(classCode) === normalSideCode;
}

export function journalAmountValidI64(amountMinor: number | bigint): boolean {
  return toExactBigInt(amountMinor, "amountMinor") > 0n;
}

export function amountInBounds(amountMinor: number | bigint): boolean {
  const v = toExactBigInt(amountMinor, "amountMinor");
  return v >= -MAX_AMOUNT_MINOR_BIGINT && v <= MAX_AMOUNT_MINOR_BIGINT;
}

/** kaikei.core/validate-entry per-line error bits: 4 negative, 8 zero, 16 both sides, 0 valid. */
export function journalLineFlags(debit: number | bigint, credit: number | bigint): number {
  const d = toExactBigInt(debit, "debit");
  const c = toExactBigInt(credit, "credit");
  if (d < 0n || c < 0n) return JOURNAL_ERROR_BITS.negative;
  if (d === 0n && c === 0n) return JOURNAL_ERROR_BITS.zeroLine;
  if (d > 0n && c > 0n) return JOURNAL_ERROR_BITS.bothSides;
  return 0;
}

/** Aggregate journal validation flags matching aiueos/kaikei_journal.cljk error bits. */
export function journalTotalsFlags(
  lineCount: number,
  lineErrorMask: number,
  totalDebit: number | bigint,
  totalCredit: number | bigint,
): number {
  if (lineCount <= 0) return JOURNAL_ERROR_BITS.empty;
  const d = toExactBigInt(totalDebit, "totalDebit");
  const c = toExactBigInt(totalCredit, "totalCredit");
  let flags =
    lineErrorMask &
    (JOURNAL_ERROR_BITS.oddBuffer |
      JOURNAL_ERROR_BITS.negative |
      JOURNAL_ERROR_BITS.zeroLine |
      JOURNAL_ERROR_BITS.bothSides);
  if (d < 0n || c < 0n) flags |= JOURNAL_ERROR_BITS.negative;
  if (d !== c) flags |= JOURNAL_ERROR_BITS.unbalanced;
  return flags;
}

export function journalEntryBalanced(
  lineCount: number,
  lineErrorMask: number,
  totalDebit: number | bigint,
  totalCredit: number | bigint,
): boolean {
  return journalTotalsFlags(lineCount, lineErrorMask, totalDebit, totalCredit) === 0;
}

/** Saturating debit - credit imbalance in minor units. */
export function journalImbalance(totalDebit: number | bigint, totalCredit: number | bigint): bigint {
  return clampI64(toExactBigInt(totalDebit, "totalDebit") - toExactBigInt(totalCredit, "totalCredit"));
}

/** Trial-balance parity: non-negative totals, exact equality, zero unclassified entries. */
export function trialBalanceParity(
  totalDebit: number | bigint,
  totalCredit: number | bigint,
  unclassifiedCount: number,
): boolean {
  const d = toExactBigInt(totalDebit, "totalDebit");
  const c = toExactBigInt(totalCredit, "totalCredit");
  return d >= 0n && c >= 0n && d === c && unclassifiedCount === 0;
}

export function fiscalYearMatch(entryFiscalYear: number, ledgerFiscalYear: number, entryDateYyyymmdd: number): boolean {
  return (
    ledgerFiscalYear >= 1900 &&
    ledgerFiscalYear <= 9999 &&
    entryFiscalYear === ledgerFiscalYear &&
    isValidYyyymmdd(entryDateYyyymmdd)
  );
}

export function periodInRange(dateYyyymmdd: number, fromYyyymmdd: number, toYyyymmdd: number): boolean {
  return (
    fromYyyymmdd >= 0 &&
    toYyyymmdd >= fromYyyymmdd &&
    dateYyyymmdd >= fromYyyymmdd &&
    dateYyyymmdd <= toYyyymmdd
  );
}

/** Journal state machine enforcing AWAI-4171 append-only posted entries. */
export function journalStatusTransition(currentStatus: number, actionKind: number): number {
  if (currentStatus === JOURNAL_STATUS.draft && actionKind === JOURNAL_ACTION.post) return JOURNAL_TRANSITION.proceed;
  if (currentStatus === JOURNAL_STATUS.posted && actionKind === JOURNAL_ACTION.reverse) return JOURNAL_TRANSITION.proceed;
  if (currentStatus === JOURNAL_STATUS.reversed && actionKind === JOURNAL_ACTION.reverse) return JOURNAL_TRANSITION.alreadyReversed;
  if (currentStatus === JOURNAL_STATUS.draft && actionKind === JOURNAL_ACTION.delete) return JOURNAL_TRANSITION.proceed;
  if (
    (currentStatus === JOURNAL_STATUS.posted ||
      currentStatus === JOURNAL_STATUS.reversed ||
      currentStatus === JOURNAL_STATUS.reversal) &&
    actionKind === JOURNAL_ACTION.delete
  ) {
    return JOURNAL_TRANSITION.deleteForbidden;
  }
  return JOURNAL_TRANSITION.invalidTransition;
}

/** Approval card transition guard matching semantic/session.mts resolveConfirmation. */
export function approvalStatusTransition(
  currentStatus: number,
  actorIsHuman: boolean,
  makerIsSameHuman: boolean,
  requiresReauth: boolean,
  reauthVerified: boolean,
): number {
  if (!actorIsHuman) return APPROVAL_TRANSITION.humanApprovalRequired;
  if (currentStatus !== APPROVAL_STATUS.pending) return APPROVAL_TRANSITION.approvalNotPending;
  if (requiresReauth && !reauthVerified) return APPROVAL_TRANSITION.reauthRequired;
  if (makerIsSameHuman) return APPROVAL_TRANSITION.makerApproverSeparation;
  return APPROVAL_TRANSITION.proceed;
}

/** Monotonic ledger sequence clamped at 0 and saturated at i32::MAX (2147483647). */
export function nextSequence(storedSeq: number): number {
  if (storedSeq < 0) return 0;
  if (storedSeq >= MAX_SEQUENCE) return MAX_SEQUENCE;
  return storedSeq + 1;
}

/**
 * Overflow-free consumption tax calculation matching aiueos/kaikei_journal.cljk::scaled.
 * mode: 0 excluded, 1 included, 2 none; rounding: 0 floor, 1 half-up, 2 ceil.
 */
export function taxForBase(baseMinor: number | bigint, rateBps: number, mode: number, rounding: number): bigint {
  if (mode === TAX_MODE.none || (mode !== TAX_MODE.excluded && mode !== TAX_MODE.included)) return 0n;
  if (rounding !== TAX_ROUNDING.floor && rounding !== TAX_ROUNDING.halfUp && rounding !== TAX_ROUNDING.ceil) return 0n;
  if (!Number.isInteger(rateBps) || rateBps <= 0 || rateBps > 10000) return 0n;
  const base = toExactBigInt(baseMinor, "baseMinor");
  const d = mode === TAX_MODE.excluded ? 10000n : 10000n + BigInt(rateBps);
  const rate = BigInt(rateBps);
  const m = base < 0n ? -base : base;
  const a = m / d;
  const b = m % d;
  const remNum = b * rate;
  const q = remNum / d;
  const r = remNum % d;
  let roundedRem = q;
  if (rounding === TAX_ROUNDING.halfUp) {
    if (r * 2n >= d) roundedRem = q + 1n;
  } else if (rounding === TAX_ROUNDING.ceil) {
    if (r > 0n) roundedRem = q + 1n;
  }
  const v = a * rate + roundedRem;
  return clampI64(base < 0n ? -v : v);
}

function daysFromCivil(date: number): bigint {
  const dt = BigInt(Math.trunc(date));
  const y0 = dt / 10000n;
  const m = dt / 100n - 100n * y0;
  const d = dt - 100n * (dt / 100n);
  const y = m <= 2n ? y0 - 1n : y0;
  const era = y / 400n;
  const yoe = y - era * 400n;
  const mp = m > 2n ? m - 3n : m + 9n;
  const doy = (153n * mp + 2n) / 5n + (d - 1n);
  const doe = yoe * 365n + yoe / 4n - yoe / 100n + doy;
  return era * 146097n + doe - 719468n;
}

/** Howard Hinnant days_between matching aiueos/kaikei_journal.cljk::days-between. */
export function daysBetween(fromYyyymmdd: number, toYyyymmdd: number): number {
  const diff = daysFromCivil(toYyyymmdd) - daysFromCivil(fromYyyymmdd);
  if (diff < -2147483648n) return -2147483648;
  if (diff > 2147483647n) return 2147483647;
  return Number(diff);
}

/** kaikei.core/aging-bucket: 0 current, 1 (1..30d), 2 (31..60d), 3 (61..90d), 4 (91d+). */
export function agingBucket(dueYyyymmdd: number, asOfYyyymmdd: number): number {
  const late = daysBetween(dueYyyymmdd, asOfYyyymmdd);
  if (late <= 0) return 0;
  if (late <= 30) return 1;
  if (late <= 60) return 2;
  if (late <= 90) return 3;
  return 4;
}

/** kaikei.core/payment-kind: 0 none, 1 exact, 2 fee-short, 3 partial, 4 overpaid. */
export function paymentKind(
  dueMinor: number | bigint,
  receivedMinor: number | bigint,
  maxFeeMinor: number | bigint,
): number {
  const due = toExactBigInt(dueMinor, "dueMinor");
  const received = toExactBigInt(receivedMinor, "receivedMinor");
  const maxFee = toExactBigInt(maxFeeMinor, "maxFeeMinor");
  if (due <= 0n || received <= 0n) return PAYMENT_KIND.none;
  if (due === received) return PAYMENT_KIND.exact;
  if (received > due) return PAYMENT_KIND.overpaid;
  if (clampI64(due - received) <= maxFee) return PAYMENT_KIND.feeShort;
  return PAYMENT_KIND.partial;
}

/** kaikei.core/match-level: 3 strong, 2 medium, 1 weak, 0 suppress. */
export function matchLevel(paymentKindCode: number, hasRef: boolean, nameMatchCode: number): number {
  if (paymentKindCode < 1 || paymentKindCode > 4) return 0;
  if (paymentKindCode === PAYMENT_KIND.partial || paymentKindCode === PAYMENT_KIND.overpaid) {
    return hasRef || nameMatchCode >= 2 ? 1 : 0;
  }
  if (hasRef || nameMatchCode >= 2) return 3;
  if (nameMatchCode === 1) return 2;
  return 1;
}

/** kaikei.core/registration-format?: "T" (84) + 13 ASCII digits (total length 14). */
export function registrationFormatOk(charCount: number, firstCodePoint: number, digitCount: number): boolean {
  return charCount === 14 && firstCodePoint === 84 && digitCount === 13;
}
