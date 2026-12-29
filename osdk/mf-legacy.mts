// Historical 15/16/17-column journals only. Modern MF has a separate importer (compat/mf.cljk).
import type { KaikeiRulesWasm } from "./kaikei-rules-wasm.mts";

export function refuse(code: string): never { throw new Error(code); }

export function* records(csv: string) {
  if (!csv || csv.length > 8_000_000 || /[\u0000\ufffd]/u.test(csv)) refuse("encoding-or-size");
  const text = csv.replace(/^\uFEFF/u, "");
  let i = 0;
  while (i < text.length) {
    const fields: string[] = [];
    for (;;) {
      if (fields.length >= 27) refuse("column-limit");
      let field = "";
      if (text[i] === '"') {
        i++;
        for (;;) {
          const end = text.indexOf('"', i);
          if (end === -1) refuse("unterminated");
          field += text.slice(i, end);
          i = end + 1;
          if (text[i] !== '"') break;
          field += '"';
          i++;
        }
      } else {
        const start = i;
        while (i < text.length && text[i] !== "," && text[i] !== "\r" && text[i] !== "\n") {
          if (text[i] === '"') refuse("quote");
          i++;
        }
        field = text.slice(start, i);
      }
      fields.push(field);
      if (i === text.length) break;
      const separator = text[i++];
      if (separator === ",") continue;
      if (separator === "\r" && text[i] === "\n") i++;
      else if (separator !== "\n" && separator !== "\r") refuse("separator");
      break;
    }
    yield fields;
  }
}

const header = [
  "取引No", "取引日", "借方勘定科目", "借方補助科目", "借方税区分", "借方部門", "借方金額(円)",
  "貸方勘定科目", "貸方補助科目", "貸方税区分", "貸方部門", "貸方金額(円)", "摘要", "タグ", "メモ", "備考", "",
];

export type Leg = {
  row: number; account: string; subaccount: string; tax: string; department: string;
  side: "debit" | "credit"; yen: bigint;
};
export type Transaction = {
  number: string; date: string; source: string[][]; legs: Leg[]; debit: bigint; credit: bigint;
};

export function isoDay(value: string) {
  if (!/^[1-9]\d{3}-\d\d-\d\d$/u.test(value) || !Number.isFinite(Date.parse(value))
    || new Date(value).toISOString().slice(0, 10) !== value) refuse("date");
  return value;
}

export function readLegacyJournal(csv: string, rules: KaikeiRulesWasm) {
  const rows = records(csv);
  const columns = rows.next().value ?? refuse("header");
  if (columns.length < 15 || columns.length > 17 || columns.some((v, i) => v !== header[i])) refuse("header");
  const byNumber = new Map<string, Transaction>();
  const review: { row: number; reason: "repeated-row" | "unnamed-column" }[] = [];
  const seen = new Set<string>();
  let previous = "", row = 0;
  for (const fields of rows) {
    if (++row > 50_000 || fields.length !== columns.length) refuse("row-size");
    const [number, rawDay] = fields;
    const dateParts = /^([1-9]\d{3})\/(\d{1,2})\/(\d{1,2})$/u.exec(rawDay) ?? refuse("date");
    const date = isoDay([dateParts[1], dateParts[2].padStart(2, "0"), dateParts[3].padStart(2, "0")].join("-"));
    if (!/^\d{1,20}$/u.test(number) || (byNumber.has(number) && previous !== number)) refuse("transaction-id");
    const entry: Transaction = byNumber.get(number) ?? { number, date, source: [], legs: [], debit: 0n, credit: 0n };
    if (date !== entry.date) refuse("date-conflict");
    previous = number;
    const key = JSON.stringify([number, date, ...fields.slice(2)]);
    if (seen.has(key)) review.push({ row, reason: "repeated-row" });
    if (fields[16]) review.push({ row, reason: "unnamed-column" });
    seen.add(key);
    entry.source.push(fields);
    const prior = entry.legs.length;
    for (const side of ["debit", "credit"] as const) {
      const i = side === "debit" ? 2 : 7;
      const [account, subaccount, tax, department, raw] = fields.slice(i, i + 5);
      if (!account && !subaccount && !tax && !department && !raw) continue;
      if (!account || account !== account.trim() || !/^[1-9]\d{0,15}$/u.test(raw)) refuse("leg");
      const yen = BigInt(raw);
      if (!rules.amountInBounds(yen) || !rules.journalAmountValid(yen)
        || rules.journalLineFlags(side === "debit" ? yen : 0n, side === "credit" ? yen : 0n)) refuse("leg");
      entry.legs.push({ row, account, subaccount, tax, department, side, yen });
      entry[side] += yen;
      if (!rules.amountInBounds(entry[side])) refuse("entry-limit");
    }
    if (prior === entry.legs.length) refuse("empty-row");
    byNumber.set(number, entry);
  }
  if (!byNumber.size) refuse("empty-journal");
  const entries = [...byNumber.values()];
  for (const entry of entries) {
    if (!rules.journalEntryBalanced(entry.legs.length, 0, entry.debit, entry.credit)) refuse("unbalanced");
  }
  return { columns, entries, review, rows: row };
}
