import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createJournalBook } from "./journal-book.mts";
import { computeValidationDigest } from "./runtime.mts";

const scope = { entityId: "sample", ledgerId: "books", fiscalYear: 2025, from: "2025-06-01", to: "2026-05-31" };
const names = ["現金", "売上", "仮受税", "資本金"];
const chart = names.map(name => ({ name }));
const open = names.map((name, i) => ({ name, openingNetDebit: ["500", "0", "0", "-500"][i] }));
const heading = "取引No,取引日,借方勘定科目,借方補助科目,借方税区分,借方部門,借方金額(円),貸方勘定科目,貸方補助科目,貸方税区分,貸方部門,貸方金額(円),摘要,タグ,メモ";
const source = [
  '001,2026/5/31,現金,本店,対象外,東,110,売上,,課税,東,100,"=A2,注記",タグ,"備考\n次行"',
  "001,2026/5/31,,,,,,仮受税,,対象外,東,10,,,",
  "002,2025/6/1,現金,,,,50,売上,,,,50,前期首,,",
];
const csv = (rows = source) => [heading,...rows].join("\r\n");
const book = () => createJournalBook(scope, chart, () => true);

describe("Legacy MF → period-local Kaikei journal", () => {
  it("records a split as one entry, preserves original lines and reconciles chronological movements", async () => {
    const b = await book();
    const v = b.validate(csv());
    assert.equal(v.rows, 3);
    assert.equal(v.transactions, 2);
    assert.deepEqual(v.totals, ["160","160","160","160"]);
    assert.throws(() => b.export(), /not-posted/);
    assert.throws(() => b.post("wrong", []), /digest/);
    assert.equal(b.post(v.digest, []).posted, 2);
    assert.throws(() => b.post(v.digest, []), /already-posted/);
    assert.throws(() => b.validate(csv()), /already-posted/);
    const { journalJson, ledgerCsv, trialCsv, basis } = b.export();
    const j = JSON.parse(journalJson);
    assert.equal(basis, "movement-only");
    assert.equal(j.receipts.length, 2);
    assert.equal(computeValidationDigest({ scope: j.scope, chart: j.chart, columns: j.columns,
      rows: j.journal.map((e: { source: string[][] }) => e.source), version: j.version }), v.digest);
    assert.equal(j.journal[0].source.length, 2);
    assert.equal(j.journal[0].source[0][14], "備考\n次行");
    assert.equal(j.records[0].entryId, "sample:books:2025:001");
    assert.equal(j.records[0].description, computeValidationDigest({ columns:j.columns, source:j.journal[0].source }));
    assert.equal(j.records[0].totalDebit, 110);
    assert.equal(j.records[0].totalCredit, 110);
    assert.equal(j.receipts[0].validationDigest, j.journal[0].validationDigest);
    assert.equal(j.receipts[0].egressPermitted, false);
    assert.equal(j.receipts[0].executionMode, "VALIDATE_AND_EXECUTE");
    assert.match(ledgerCsv, /"現金","2025-06-01".*"50","0","50"/u);
    assert.match(ledgerCsv, /"現金","2026-05-31".*"本店","東","対象外","110","0","160","'=A2,注記"/u);
    assert.match(trialCsv, /"売上","0","150","0","150"/u);
    assert.doesNotMatch(trialCsv, /期末/u);
  });
  it("includes opening and closing balances only for a complete balanced chart", async () => {
    const b = await createJournalBook(scope, open, () => true);
    b.post(b.validate(csv()).digest, []);
    assert.deepEqual(b.export().totals, ["500","500","160","160","660","660"]);
    assert.match(b.export().trialCsv, /"資本金","0","500","0","0","0","500"/u);
    for (const bad of [open.slice(0,3), [chart[0],...open.slice(1)], [...open,open[0]]]) {
      const other = await createJournalBook(scope, bad, () => true);
      assert.throws(() => other.validate(csv()), /opening|account/);
    }
  });
  it("requires exact acknowledgement of repeated rows and unnamed values, keeping both", async () => {
    const b = await book();
    const row = source[2] + ",備考,未分類";
    const v = b.validate([heading + ",備考,",row,row].join("\n"));
    assert.deepEqual(v.review, ["1:unnamed-column","2:repeated-row","2:unnamed-column"]);
    assert.throws(() => b.post(v.digest, []), /review/);
    assert.throws(() => b.post(v.digest, [...v.review].reverse()), /review/);
    b.post(v.digest, v.review);
    const j = JSON.parse(b.export().journalJson);
    assert.equal(j.records[0].totalDebit, 100);
    assert.equal(j.journal[0].source[1][16], "未分類");
  });
  it("rejects balanced aggregate with offsetting malformed entries and invalidates a stale preview", async () => {
    const b = await book();
    const prior = b.validate(csv());
    const invalid = [source[0], source[1].replace(",10,", ",9,"), source[2].replace("50,前", "51,前")];
    assert.throws(() => b.validate(csv(invalid)), /unbalanced/);
    assert.throws(() => b.post(prior.digest, []), /not-validated/);
    assert.throws(() => b.export(), /not-posted/);
  });
  it("binds scoped approvals and rechecks authorization even after successful validation", async () => {
    let post = false, read = false;
    const b = await createJournalBook(scope, chart, (s, op, digest) => s.entityId === "sample"
      && (op === "validate" || (!!digest && (op === "post" ? post : read))));
    const other = await createJournalBook({...scope, entityId:"another"}, chart, () => true);
    const v = b.validate(csv());
    assert.throws(() => b.post(other.validate(csv()).digest, []), /digest/);
    assert.throws(() => b.post(v.digest, []), /access/);
    post = true;
    b.post(v.digest, []);
    assert.throws(() => b.export(), /access/);
    read = true;
    assert.equal(b.export().basis, "movement-only");
    const denied = await createJournalBook(scope, chart, () => false);
    assert.throws(() => denied.validate(csv()), /access/);
  });
  it("blocks unknown accounts, malformed dates, noncontiguous IDs, invalid legs and unsupported formats", async () => {
    const b = await book();
    for (const bad of [csv().replace("売上","未登録"), csv().replace("2025/6/1","2025/5/31"),
      csv().replace("2025/6/1","2026/2/29"),csv().replace("110","900000000000001"),
      csv().replace("110","0"),csv().replace("110","-110"),csv().replace("取引No","No"),
      csv([source[0],source[2],source[1]]),csv().replace(",,,,,,仮",",,孤立,,,,仮"),
      csv().replace("次行","sk-" + "a".repeat(17)),csv().replace("2026/5/31","2026/5/30")]) {
      assert.throws(() => b.validate(bad));
      assert.throws(() => b.export(), /not-posted/);
    }
  });
  it("compares exact yen above the JS safe integer range across transactions", async () => {
    const b = await book();
    const rows = Array.from({length:11},(_,i) => source[2].replace("002,",i+",").replaceAll("50","899999999999999"));
    const v = b.validate("\uFEFF" + [heading + ",備考", ...rows.map(row => row + ",注")].join("\n"));
    assert.equal(v.totals[0], "9899999999999989");
    b.post(v.digest, []);
    assert.match(b.export().trialCsv, /9899999999999989/u);
  });
});
