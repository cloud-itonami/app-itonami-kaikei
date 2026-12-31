import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { describe, it } from "node:test";
import { createJournalBook } from "./journal-book.mts";
import { boxFields, diffBoxIndex, readBoxIndex } from "./box-index.mts";
import type { EvidenceInput, Grant } from "./box-evidence.mts";

const scope = { entityId:"sample", ledgerId:"books", fiscalYear:2025, from:"2025-06-01", to:"2026-05-31" };
const entityId = scope.entityId, target = "sample:books:2025:";
const head = "取引No,取引日,借方勘定科目,借方補助科目,借方税区分,借方部門,借方金額(円),貸方勘定科目,貸方補助科目,貸方税区分,貸方部門,貸方金額(円),摘要,タグ,メモ";
const csv = [head,"1,2025/6/2,現金,,,,100,売上,,,,100,,,","2,2025/6/2,現金,,,,50,売上,,,,50,,,"].join("\n");
const make = (ok=()=>true) => createJournalBook(scope, [{name:"現金"},{name:"売上"}], ok);
async function posted(ok=()=>true) {
  const b = await make(ok);
  b.post(b.validate(csv).digest, []);
  return b;
}
const index = (...rows: string[]) => [boxFields.join(","), ...rows].join("\r\n");
const row = (id:string, yen=150, flag="") =>
  [ "", "請求書", "", "", "2025/6/2", '"架空,店"', "", yen, '"note'+"\n"+'next"', "duplicate.pdf",
    "3 B", "", "", "", id, "https://example.invalid", "", flag ].join(",");
const file = (id:string, content="abc") => ({id, entityId, kind:"original" as const, bytes:Buffer.from(content),
  expectedSha256:createHash("sha256").update(content).digest("hex")});
const allocations = [{id:"01",entryId:target+"1",yen:100},{id:"01",entryId:target+"2",yen:50}];
const input = (): EvidenceInput => ({entityId,index:index(row("01")),expectedCount:1,papers:[file("01")],allocations});

describe("Box inventory and posted journal evidence", () => {
  it("tracks index drift by ID, not name, preserves quoting, and rejects malformed listings", () => {
    const src = "\uFEFF"+index(row("01"),row("1"));
    const r = readBoxIndex(src).items;
    assert.equal(r.size,2);
    assert.equal(r.get("01")?.fields[8],"note\nnext");
    assert.deepEqual(diffBoxIndex(src,index(row("1",100),row("02"))),
      { added:["02"],missing:["01"],changed:["1"] });
    for (const s of [index(row("x"),row("x")),index(row("")),index(),src.replace("金額","ファイル名"),
        index(row("01")+",extra"),index('"unfinished')]) assert.throws(()=>readBoxIndex(s));
  });
  it("distinguishes verified originals from previews, unknown provenance, missing and repeated content", async () => {
    const db = (await posted()).evidence(()=>true);
    const v = db.validate({entityId,index:index(...["01","02","03","04","05"].map(id=>row(id))),expectedCount:5,
      papers:[file("01"),{...file("02","def"),kind:"preview"},{...file("03","ghi"),expectedSha256:undefined},file("04")],
      allocations:[]});
    assert.deepEqual(v.rows.map(r=>r.state),["verified","preview","unverified","verified","missing"]);
    assert.deepEqual(v.rows.map(r=>r.duplicate),[true,false,false,true,false]);
    assert.equal(v.linked,0);
    db.bind(v.digest);
    for (const id of ["02","03","05"]) assert.throws(()=>db.original(id),/not-original/);
    assert.equal(db.search({state:"missing"})[0].id,"05");
  });
  it("binds only posted receipts, checks both sides of a split and preserves immutable bytes", async () => {
    const unposted=await make();
    assert.throws(()=>(unposted.evidence(()=>true)),/not-posted/);
    const db = (await posted()).evidence(()=>true);
    const data=input(), v = db.validate(data);
    assert.equal(v.linked,1);
    data.papers[0].bytes.fill(0);
    v.rows[0].allocations[0].yen=1;
    assert.throws(()=>db.bind("wrong"),/digest/);
    db.bind(v.digest);
    assert.throws(()=>db.bind(v.digest));
    const out=db.search({partner:"架空,店",day:"2025-06-02",yen:150,entryId:target+"2"});
    assert.equal(out[0].allocations[0].yen,100);
    assert.equal(out[0].allocations[1].validationDigest.length,64);
    db.original("01").fill(0);
    assert.equal(Buffer.from(db.original("01")).toString(),"abc");
  });
  it("supports two originals against one posted total without accepting an unallocated yen", async () => {
    const db=(await posted()).evidence(()=>true);
    const shared={ entityId,index:index(row("01",60),row("02",40)),expectedCount:2,
      papers:[file("01"),file("02","def")],allocations:[
        {id:"01",entryId:target+"1",yen:60},{id:"02",entryId:target+"1",yen:40}] };
    const result=db.validate(shared);
    assert.equal(result.linked,2);
    db.bind(result.digest);
    assert.equal(db.search({entryId:target+"1"}).length,2);
    assert.equal(db.search({entryId:target+"2"}).length,0);
    const other=await make();
    other.post(other.validate(csv.replace("2025/6/2","2025/6/3")).digest,[]);
    assert.throws(()=>other.evidence(()=>true).restore(db.export(),result.digest),/restore-scope/);
  });
  it("refuses missing, mismatched, duplicate, unverified and cross-scope evidence", async () => {
    const db=(await posted()).evidence(()=>true);
    const first=db.validate(input());
    for(const invalid of [
      {entityId:"other"},{expectedCount:2},{papers:[{...file("01"),entityId:"elsewhere"}]},
      {papers:[file("02")]},{papers:[{...file("01"),bytes:Buffer.from("xxx")}]},
      {papers:[file("01","longer")]},{index:index(row("01",150,"未確定"))},
      {papers:[]},{papers:[{...file("01"),kind:"preview" as const}]},
      {papers:[{...file("01"),expectedSha256:undefined}]},
      {index:index(row("01"),row("02")),expectedCount:2,papers:[file("01"),file("02")]},
      {allocations:[allocations[0]]},{allocations:[...allocations,allocations[0]]},
      {allocations:[{...allocations[0],entryId:"other:books:2025:1"}]},
      {allocations:[{...allocations[0],yen:99},allocations[1]]},
      {index:index(row("01",151))},{index:index(row("01")).replace("2025/6/2","2025/6/3")},
    ]) assert.throws(()=>db.validate({...input(),...invalid}));
    assert.throws(()=>db.bind(first.digest),/not-validated/);
  });
  it("rechecks the journal and evidence grants for every read, export, bind and restore",async()=>{
    let journal=true, read=true, write=true;
    const auth: Grant = (s,op) => s.entityId===entityId && (op==="bind"?write:op==="read-original"?read:true);
    const b=await posted(()=>journal), db=b.evidence(auth), v=db.validate(input());
    write=false;
    assert.throws(()=>db.bind(v.digest),/access/);
    write=true;
    db.bind(v.digest);
    const raw=db.export(), restored=b.evidence(auth);
    write=false;
    assert.throws(()=>restored.restore(raw,v.digest),/access/);
    write=true;
    assert.throws(()=>restored.restore(raw,"different"));
    assert.throws(()=>restored.restore(raw.replace("note","tampered"),v.digest));
    assert.throws(()=>restored.restore(raw.replace("YWJj","QUJD"),v.digest));
    restored.restore(raw,v.digest);
    assert.deepEqual(restored.search({}),db.search({}));
    assert.equal(restored.export(),raw);
    read=false;
    assert.throws(()=>db.export(),/access/);
    assert.throws(()=>db.original("01"),/access/);
    journal=false;
    assert.throws(()=>db.search({}),/access/);
  });
});
