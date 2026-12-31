// Local evidence sidecar. A host must supply independently trusted scope,
// acquisition hashes, user-selected allocations and an atomic encrypted store.
import { createHash } from "node:crypto";
import { readBoxIndex } from "./box-index.mts";
import { refuse } from "./mf-legacy.mts";
import { assertGreenCrossSafe, computeValidationDigest } from "./runtime.mts";

export type BoxScope = Readonly<{ entityId: string; ledgerId: string; fiscalYear: number }>;
export type BoxAction = "inspect" | "bind" | "search" | "export" | "read-original";
export type Grant = (scope: BoxScope, action: BoxAction, digest?: string) => boolean;
type Paper = { id: string; entityId: string; bytes: Uint8Array; kind: "original" | "preview"; expectedSha256?: string };
type Allocation = { id: string; entryId: string; yen: number };
export type EvidenceInput = {
  entityId: string; index: string; expectedCount: number; papers: Paper[]; allocations: Allocation[];
};
type Anchor = { entryId: string; validationDigest: string; total: number; day: string };
type State = "missing" | "preview" | "unverified" | "verified";
const hash = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
const hex = /^[a-f0-9]{64}$/u;
const positive = (n: number) => Number.isSafeInteger(n) && n > 0;
const add = (x: number, y: number) => positive(x + y) ? x + y : refuse("allocation-overflow");

// No automatic matching. Only the trusted, already-posted book supplies anchors.
export function evidenceStore(scope: BoxScope, bookDigest: string, committed: Anchor[], grant: Grant) {
  const owner = Object.freeze({ entityId: scope.entityId, ledgerId: scope.ledgerId, fiscalYear: scope.fiscalYear });
  const anchors = new Map(committed.map(a => [a.entryId, { ...a }]));
  const prefix = [owner.entityId, owner.ledgerId, owner.fiscalYear, ""].join(":");
  if (!hex.test(bookDigest) || !anchors.size || anchors.size !== committed.length || committed.some(a =>
    !a.entryId.startsWith(prefix) || !hex.test(a.validationDigest) || !positive(a.total))) refuse("invalid-book");
  function allow(op: BoxAction, digest?: string) {
    if (grant(owner, op, digest) !== true) refuse("access");
  }
  function check(input: EvidenceInput) {
    const { entityId, index, expectedCount, papers, allocations } = input;
    if (entityId !== owner.entityId) refuse("wrong-company");
    const { items } = readBoxIndex(index);
    assertGreenCrossSafe({ index });
    if (items.size !== expectedCount || papers.length > expectedCount || allocations.length > 100000) refuse("count");
    const files = new Map<string,{state: State; data: Buffer; sha: string}>();
    const seen = new Map<string,number>();
    let total = 0;
    for (const { id, bytes, kind, entityId: source, expectedSha256 } of papers) {
      if (source !== entityId || !items.has(id) || files.has(id)) refuse("paper-identity");
      if (kind !== "original" && kind !== "preview") refuse("paper-kind");
      if (!(bytes instanceof Uint8Array) || !bytes.length || (total += bytes.length) > 128 * 1024 * 1024)
        refuse("paper-size");
      const data = Buffer.from(bytes), sha = hash(data);
      if (expectedSha256 !== undefined && expectedSha256 !== sha) refuse("paper-integrity");
      const listed = items.get(id)!.byteCount;
      if (kind === "original" && listed !== null && listed !== data.length) refuse("paper-length");
      assertGreenCrossSafe({ paper: data.toString("latin1") });
      const state = kind === "preview" ? "preview" : expectedSha256 ? "verified" : "unverified";
      files.set(id, { state, data, sha });
      seen.set(sha, (seen.get(sha) ?? 0) + 1);
    }
    const links = new Map<string,Map<string,number>>(), totals = new Map<string,number>();
    for (const { id, entryId, yen } of allocations) {
      const entry = anchors.get(entryId) ?? refuse("journal-not-posted");
      const doc = items.get(id) ?? refuse("unknown-paper");
      const file = files.get(id);
      if (file?.state !== "verified" || seen.get(file.sha) !== 1 || doc.uncertain ||
          !doc.day || !doc.partner.trim() || doc.day !== entry.day || !doc.yen) refuse("allocation-held");
      const group = links.get(id) ?? new Map<string,number>();
      if (!positive(yen) || group.has(entryId)) refuse("allocation-invalid");
      group.set(entryId, yen);
      links.set(id, group);
      totals.set(entryId, add(totals.get(entryId) ?? 0, yen));
    }
    for (const [id, sum] of totals) if (sum !== anchors.get(id)!.total) refuse("journal-total");
    const rows = [...items.values()].map(d => {
      const file = files.get(d.id), parts = links.get(d.id);
      if (parts && [...parts.values()].reduce(add,0) !== d.yen) refuse("paper-total");
      return { id: d.id, name: d.name, partner: d.partner, day: d.day, yen: d.yen,
        state: file?.state ?? "missing", sha256: file?.sha ?? null, bytes: file?.data.length ?? null,
        duplicate: !!file && seen.get(file.sha)! > 1, uncertain: d.uncertain,
        allocations: [...(parts ?? [])].map(([entryId, yen]) =>
          ({ entryId, yen, validationDigest: anchors.get(entryId)!.validationDigest })) };
    });
    const digest = computeValidationDigest({ version:"box.v1", owner, bookDigest, index, expectedCount, rows });
    return { rows, digest, index, files };
  }
  let pending: ReturnType<typeof check> | undefined, saved: typeof pending;
  let busy = false;
  function run<T>(f: () => T) {
    if (busy) refuse("busy");
    busy = true;
    try { return f(); } finally { busy = false; }
  }
  function current(action: BoxAction) {
    const batch = saved ?? refuse("not-bound");
    allow(action, batch.digest);
    return batch;
  }
  return {
    validate(input: EvidenceInput) {
      return run(() => {
        if (saved) refuse("already-bound");
        pending = undefined;
        allow("inspect");
        const a = check(input);
        pending = a;
        return { digest: a.digest, rows: structuredClone(a.rows), linked: a.rows.filter(r => r.allocations.length).length,
          originals: a.rows.filter(r => r.state === "verified").length, listed: a.rows.length };
      });
    },
    // This receipt records a possibly partial archive. Never marks missing items recovered.
    bind(digest: string) {
      return run(() => {
        const batch = pending ?? refuse("not-validated");
        if (digest !== batch.digest) refuse("digest");
        allow("bind", digest);
        saved = batch;
        pending = undefined;
        return { digest, bookDigest, count: batch.rows.length };
      });
    },
    search(filter: {id?: string; entryId?: string; day?: string; partner?: string; yen?: number; state?: State}) {
      return run(() => structuredClone(current("search").rows.filter(r =>
        (filter.id === undefined || filter.id === r.id) &&
        (filter.entryId === undefined || r.allocations.some(a => a.entryId === filter.entryId)) &&
        (filter.day === undefined || filter.day === r.day) &&
        (filter.partner === undefined || filter.partner === r.partner) &&
        (filter.yen === undefined || filter.yen === r.yen) &&
        (filter.state === undefined || filter.state === r.state))));
    },
    original(id: string) {
      return run(() => {
        const file = current("read-original").files.get(id);
        if (file?.state !== "verified") refuse("not-original");
        return Uint8Array.from(file.data);
      });
    },
    export() {
      return run(() => {
        const { digest, index, rows, files } = current("export");
        if (files.size) allow("read-original", digest);
        const papers = rows.flatMap(r => {
          const f = files.get(r.id);
          if (!f) return [];
          return [{ id: r.id, data: f.data.toString("base64"), kind: f.state === "preview" ? "preview" : "original",
            expectedSha256: f.state === "verified" ? f.sha : undefined }];
        });
        const allocations = rows.flatMap(r => r.allocations.map(({entryId, yen}) => ({ id:r.id, entryId, yen })));
        return JSON.stringify({ version:"box.v1", owner, digest, bookDigest, index, papers, allocations, expectedCount:rows.length });
      });
    },
    restore(raw: string, pinnedDigest: string) {
      return run(() => {
        if (saved) refuse("already-bound");
        pending = undefined;
        allow("inspect");
        const payload = JSON.parse(raw);
        if (payload.version !== "box.v1" || payload.digest !== pinnedDigest || payload.bookDigest !== bookDigest ||
            JSON.stringify(payload.owner) !== JSON.stringify(owner)) refuse("restore-scope");
        const papers = payload.papers.map((p: {id:string; data:string; kind:Paper["kind"]; expectedSha256?:string}) => {
          const bytes = Buffer.from(p.data, "base64");
          if (bytes.toString("base64") !== p.data) refuse("restore-encoding");
          return { id:p.id, bytes, kind:p.kind, entityId:owner.entityId, expectedSha256:p.expectedSha256 };
        });
        const restored = check({ entityId:owner.entityId, index:payload.index, expectedCount:payload.expectedCount,
          allocations:payload.allocations, papers });
        if (restored.digest !== pinnedDigest) refuse("restore-integrity");
        allow("bind", pinnedDigest);
        saved = restored;
        return { digest:pinnedDigest, count:restored.rows.length };
      });
    },
  };
}
