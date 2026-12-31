import { evidenceStore, type Grant } from "./box-evidence.mts";
import { readFileSync } from "node:fs";
import { loadKaikeiRulesWasm } from "./kaikei-rules-wasm.mts";
import { assertGreenCrossSafe, computeValidationDigest, createDomainOsdkRuntime } from "./runtime.mts";
import { isoDay, readLegacyJournal, refuse } from "./mf-legacy.mts";
import { journalReports, type Account } from "./journal-reports.mts";

type Scope = Readonly<{ entityId: string; ledgerId: string; fiscalYear: number; from: string; to: string }>;
type Authorize = (scope: Scope, action: "validate" | "post" | "export", digest?: string) => boolean;
const id = (value: string) => typeof value === "string" && /^[a-zA-Z0-9._-]{1,100}$/u.test(value);

// The host binds a trusted authorization function and an independently verified account chart.
// Each instance represents ONE immutable local period snapshot. No implicit persistence or egress.
export async function createJournalBook(input: Scope, accounts: Account[], authorize: Authorize) {
  const { entityId, ledgerId, fiscalYear, from, to } = input;
  if (!id(entityId) || !id(ledgerId) || !Number.isInteger(fiscalYear) || fiscalYear < 1000 || fiscalYear > 9999
    || isoDay(from) > isoDay(to)) refuse("scope");
  const scope = Object.freeze({ entityId, ledgerId, fiscalYear, from, to });
  const chart = accounts.map(({name, openingNetDebit}) => ({name, openingNetDebit}));
  const rules = await loadKaikeiRulesWasm(
    readFileSync(new URL("../wasm/kaikei-rules.wasm", import.meta.url)),
    JSON.parse(readFileSync(new URL("../operations/wasm-manifest.json", import.meta.url), "utf8")),
  );
  function allow(action: Parameters<Authorize>[1], digest?: string) {
    if (authorize(scope, action, digest) !== true) refuse("access");
  }
  function prepare(csv: string) {
    assertGreenCrossSafe({ csv, accounts: JSON.stringify(chart), entityId, ledgerId });
    const { columns, entries, review, rows } = readLegacyJournal(csv, rules);
    const reports = journalReports(chart, entries, rules);
    const runtime = createDomainOsdkRuntime();
    const createdAt = new Date().toISOString();
    const digest = computeValidationDigest({ scope, chart, columns, rows: entries.map(e => e.source),
      version: "kaikei.mf-legacy.v1" });
    const journal = entries.map(entry => {
      if (entry.date < from || entry.date > to) refuse("outside-period");
      const entryId = [entityId, ledgerId, fiscalYear, entry.number].join(":");
      // Commit the original column order, metadata and all one-sided rows to the receipt.
      // The local sidecar retains them without pretending they are generated SDK properties.
      const lineDigest = computeValidationDigest({ columns, source: entry.source });
      const params = { entryId, ledgerId, fiscalYear, entryDate: entry.date, createdAt,
        totalDebit: Number(entry.debit), totalCredit: Number(entry.credit), description: lineDigest,
        governanceStatus: "admitted", egressPermitted: false };
      const checked = runtime.executeAction("record-journal-entry", "VALIDATE_ONLY", params);
      if (!checked.ok || !checked.receipt) refuse("osdk-validation");
      return { params, validationDigest: checked.receipt.validationDigest, source: entry.source };
    });
    const decisions = review.map(item => item.row + ":" + item.reason);
    return { runtime, journal, reports, columns, digest, decisions, rows };
  }
  let pending: ReturnType<typeof prepare> | undefined;
  let published: ReturnType<typeof prepare> | undefined;
  let busy = false;
  function exclusive<T>(fn: () => T) {
    if (busy) refuse("busy");
    busy = true;
    try { return fn(); } finally { busy = false; }
  }
  return {
    /** Parse a decoded historical CSV. Review keys use 1-based data rows, excluding the header. */
    validate(csv: string) {
      return exclusive(() => {
        allow("validate");
        if (published) refuse("already-posted");
        pending = undefined;
        const batch = prepare(csv);
        pending = batch;
        return { scope, digest: batch.digest, rows: batch.rows, transactions: batch.journal.length,
          review: [...batch.decisions], basis: batch.reports.basis, totals: [...batch.reports.totals] };
      });
    },
    /** Supply only individually reviewed keys, in preview order. Never auto-approve warnings. */
    post(digest: string, confirmed: readonly string[]) {
      return exclusive(() => {
        if (published) refuse("already-posted");
        const batch = pending ?? refuse("not-validated");
        if (digest !== batch.digest) refuse("digest");
        if (!Array.isArray(confirmed) || confirmed.length !== batch.decisions.length
          || batch.decisions.some((key, i) => key !== confirmed[i])) refuse("review");
        allow("post", digest);
        // No external store is touched. Any error discards the private runtime, including partial writes.
        pending = undefined;
        for (const { params, validationDigest } of batch.journal) {
          const result = batch.runtime.executeAction("record-journal-entry", "VALIDATE_AND_EXECUTE",
            { ...params, validationDigest });
          if (!result.ok || result.receipt?.validationDigest !== validationDigest) refuse("osdk-post");
        }
        if (batch.runtime.getReceipts().length !== batch.journal.length) refuse("receipt-count");
        published = batch;
        return { digest, posted: batch.journal.length };
      });
    },
    /** The host supplies document authorization separately from journal access. */
    evidence(grant: Grant) {
      return exclusive(() => {
        const batch = published ?? refuse("not-posted");
        allow("export", batch.digest);
        const receipts = batch.runtime.getReceipts();
        const anchors = batch.journal.map(({ params, validationDigest }, i) => {
          const receipt = receipts[i];
          if (receipt?.executionMode !== "VALIDATE_AND_EXECUTE" || receipt.primaryKeyValue !== params.entryId ||
              receipt.validationDigest !== validationDigest) refuse("invalid-journal-receipt");
          return { entryId: params.entryId, validationDigest, total: params.totalDebit, day: params.entryDate };
        });
        return evidenceStore(scope, batch.digest, anchors, (target, op, digest) => {
          allow("export", batch.digest);
          return grant(target, op, digest);
        });
      });
    },
    /** Local, sensitive artifacts. Treat CSV as a spreadsheet view and JSON as the lossless row source. */
    export() {
      return exclusive(() => {
        const batch = published ?? refuse("not-posted");
        allow("export", batch.digest);
        const journalJson = JSON.stringify({ version: "kaikei.mf-legacy.v1", scope, chart, digest: batch.digest,
          columns: batch.columns, reviewed: batch.decisions, journal: batch.journal,
          records: batch.runtime.listObjects("KaikeiJournalEntry"), receipts: batch.runtime.getReceipts() });
        return { journalJson, ...batch.reports, totals: [...batch.reports.totals] };
      });
    },
  };
}
