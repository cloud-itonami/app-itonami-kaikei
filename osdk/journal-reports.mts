import type { KaikeiRulesWasm } from "./kaikei-rules-wasm.mts";
import { refuse, type Transaction } from "./mf-legacy.mts";

export type Account = { name: string; openingNetDebit?: string };

function csv(rows: string[][]) {
  // Spreadsheet input is untrusted even inside quoted fields. Preserve originals in JSON.
  return "\uFEFF" + rows.map(row => row.map(field => {
    const guarded = /^[\s\u0000-\u001f]*[=+@-]/u.test(field) && !/^-\d+$/u.test(field) ? "'" + field : field;
    return '"' + guarded.replaceAll('"', '""') + '"';
  }).join(",")).join("\r\n") + "\r\n";
}

export function journalReports(chart: Account[], entries: Transaction[], rules: KaikeiRulesWasm) {
  const withOpening = chart.some(a => a.openingNetDebit !== undefined);
  const accounts = new Map<string, { opening: bigint; debit: bigint; credit: bigint }>();
  let broughtForward = 0n;
  for (const { name, openingNetDebit: value } of chart) {
    if (!name || name.trim() !== name || accounts.has(name)) refuse("account");
    if (withOpening && (typeof value !== "string" || !/^(?:0|-?[1-9]\d{0,15})$/u.test(value))) refuse("opening");
    const opening = BigInt(value ?? "0");
    if (!rules.amountInBounds(opening)) refuse("opening-limit");
    accounts.set(name, { opening, debit: 0n, credit: 0n });
    broughtForward += opening;
  }
  if (broughtForward !== 0n) refuse("opening-parity");
  const ledger = [["勘定科目","取引日","取引No","原票行","補助科目","部門","税区分","借方","貸方",
    withOpening ? "借方差引残高" : "借方差引累計増減","摘要"]];
  const trial = [withOpening
    ? ["勘定科目","期首借方","期首貸方","借方","貸方","期末借方","期末貸方"]
    : ["勘定科目","借方","貸方","借方純増減","貸方純増減"]];
  const split = (n: bigint) => [String(n > 0n ? n : 0n), String(n < 0n ? -n : 0n)];
  const lines: string[][] = [];
  for (const entry of entries.toSorted((a,b) => a.date.localeCompare(b.date))) {
    for (const leg of entry.legs) {
      const account = accounts.get(leg.account) ?? refuse("unmapped-account");
      account[leg.side] += leg.yen;
      const net = account.opening + account.debit - account.credit;
      const memo = entry.source[leg.row - entry.legs[0].row][12];
      lines.push([leg.account, entry.date, entry.number, String(leg.row), leg.subaccount, leg.department,
        leg.tax, ...split(leg.side === "debit" ? leg.yen : -leg.yen), String(net), memo]);
    }
  }
  // Stable sort preserves input order for multiple legs of one account on the same day.
  lines.sort((a,b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
  for (const line of lines) ledger.push(line);
  const totals = trial[0].slice(1).map(() => 0n);
  for (const [name, { opening, debit, credit }] of accounts) {
    const amounts = [...(withOpening ? split(opening) : []), String(debit), String(credit),
      ...split(opening + debit - credit)];
    trial.push([name, ...amounts]);
    amounts.forEach((v,i) => totals[i] += BigInt(v));
  }
  for (let i = 0; i < totals.length; i += 2) {
    if (totals[i] > 0x7fffffffffffffffn || totals[i+1] > 0x7fffffffffffffffn
      || !rules.trialBalanceParity(totals[i], totals[i+1], 0)) refuse("trial-parity");
  }
  trial.push(["合計", ...totals.map(String)]);
  return { basis: withOpening ? "opening-and-movement" : "movement-only",
    ledgerCsv: csv(ledger), trialCsv: csv(trial), totals: totals.map(String) };
}
