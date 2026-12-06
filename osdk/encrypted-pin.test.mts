import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";
import { KaikeiOntologyService } from "./domain-engine.mts";
import {
  PACK_CAPABILITY,
  PACK_SERVICE,
  YATAVERSE_ORIGIN,
  createSnapshotPinner,
  openSnapshotPack,
  packOperations,
  sealSnapshotPack,
  type Broker,
  type BrokerSelector,
} from "./encrypted-pin.mts";
import { InProcessFoundryError, InProcessFoundryHost } from "./in-process-foundry.mts";
import { createKaikeiOsdkClient } from "./yataverse-client.mts";

const vendorDir = join(import.meta.dirname, "vendor", "yataverse");
const { parseCar } = await import(pathToFileURL(join(vendorDir, "car.mts")).href);
const { verifyBlock } = await import(pathToFileURL(join(vendorDir, "cid.mts")).href);
const sha256Hex = (b: Uint8Array) => createHash("sha256").update(b).digest("hex");

/**
 * yataverse.com's Drive pack route as the Worker enforces it (worker/src/drive-packs.mts): CAR
 * content type, id = SHA-256 of the body, well-formed CAR whose blocks hash to their CIDs,
 * JSON receipt {sha256, bytes}. Behind a broker that counts consents per operation.
 */
function fakeYataverse() {
  const packs = new Map<string, Uint8Array>();
  const wire: Uint8Array[] = [];
  const consents: string[] = [];
  let deny = false;
  const broker: Broker = {
    async invoke(selector: BrokerSelector, { input, init }) {
      assert.equal(selector.capability, PACK_CAPABILITY);
      assert.equal(selector.service, PACK_SERVICE);
      consents.push(selector.operation);
      if (deny) throw new Error("client operation was not approved");
      const url = new URL(input);
      assert.equal(url.origin, YATAVERSE_ORIGIN);
      const id = /^\/awai-drive\/v1\/packs\/([a-f0-9]{64})$/.exec(url.pathname)?.[1];
      if (!id || url.search) return new Response(JSON.stringify({ error: "not-found" }), { status: 404 });
      if (init.method === "PUT") {
        assert.equal(new Headers(init.headers).get("content-type"), "application/vnd.ipld.car");
        const body = init.body as Uint8Array;
        wire.push(body);
        if (sha256Hex(body) !== id) return new Response(JSON.stringify({ error: "digest-mismatch" }), { status: 400 });
        const car = parseCar(body);
        for (const block of car.blocks) if (!verifyBlock(block.cid, block.bytes)) return new Response("{}", { status: 400 });
        packs.set(id, body);
        return new Response(JSON.stringify({ sha256: id, bytes: body.length }), { status: 200 });
      }
      const bytes = packs.get(id);
      return bytes ? new Response(new Uint8Array(bytes) as BodyInit, { status: 200 }) : new Response(JSON.stringify({ error: "not-found" }), { status: 404 });
    },
  };
  return { broker, packs, wire, consents, setDeny: (v: boolean) => { deny = v; } };
}

async function seededHost(keyBytes: Uint8Array, storeId: string) {
  const handle = await createKaikeiOsdkClient({ mode: "in-process", hostOptions: { keyBytes, storeId } });
  if (handle.mode !== "in-process") assert.fail("expected in-process mode");
  const svc = new KaikeiOntologyService(handle.client);
  await svc.createLedger({ ledgerId: "ledger-secret-2025", fiscalYear: 2025, entityName: "Confidential Studio KK", actor: { kind: "agent", id: "bot:Itonami" } });
  return handle.host;
}

const codeOf = (code: string) => (err: unknown) => err instanceof InProcessFoundryError && err.code === code;

test("pin uploads only ciphertext, one consent per operation, and restores into a fresh host", async () => {
  const keyBytes = randomBytes(32);
  const host = await seededHost(keyBytes, "kaikei-pin-store");
  const y = fakeYataverse();
  const pinned = await createSnapshotPinner(host, keyBytes, { broker: y.broker }).pin();
  assert.match(pinned.packId, /^[a-f0-9]{64}$/);
  assert.match(pinned.rootCid, /^bafyrei[a-z2-7]+$/, "root is a CIDv1 dag-cbor block");
  assert.deepEqual(y.consents, ["upload", "download"], "publish reads the pack back");
  assert.equal(host.getNetworkAttemptCount(), 0, "the Foundry host itself makes no network call");

  // Nothing identifying crosses the wire: no names, ids, object types, store or app scope.
  const sent = Buffer.concat(y.wire).toString("latin1");
  for (const secret of ["Confidential Studio KK", "ledger-secret-2025", "KaikeiLedger", "kaikei-pin-store", "app-itonami-kaikei", "itonami-kaikei"]) {
    assert.ok(!sent.includes(secret), `plaintext "${secret}" in the uploaded pack`);
  }

  const fresh = new InProcessFoundryHost({ keyBytes, storeId: "kaikei-pin-store" });
  const restored = await createSnapshotPinner(fresh, keyBytes, { broker: y.broker }).restore(pinned.packId);
  assert.equal(restored.commitSeq, pinned.commitSeq);
  assert.equal(fresh.readRow("KaikeiLedger", "ledger-secret-2025")?.entityName, "Confidential Studio KK");
  assert.equal(fresh.getNetworkAttemptCount(), 0);
});

test("restore fails closed: wrong key, other store, tampered pack, rollback, denied consent", async () => {
  const keyBytes = randomBytes(32);
  const host = await seededHost(keyBytes, "kaikei-pin-store");
  const y = fakeYataverse();
  const first = await createSnapshotPinner(host, keyBytes, { broker: y.broker }).pin();

  await assert.rejects(
    createSnapshotPinner(new InProcessFoundryHost({ keyBytes: randomBytes(32), storeId: "kaikei-pin-store" }), randomBytes(32), { broker: y.broker }).restore(first.packId),
    codeOf("AEAD_AUTH_FAILED"),
  );
  await assert.rejects(
    createSnapshotPinner(new InProcessFoundryHost({ keyBytes, storeId: "another-store" }), keyBytes, { broker: y.broker }).restore(first.packId),
    codeOf("AEAD_AUTH_FAILED"),
    "the store binding is part of the key derivation and AAD",
  );

  // A flipped ciphertext byte, repacked so the CAR and digest are valid again, still fails the AEAD.
  const snapshot = host.exportEncryptedSnapshot();
  const sealed = await sealSnapshotPack(snapshot, keyBytes);
  const tampered = Uint8Array.from(sealed.car);
  tampered[tampered.length - 20]! ^= 0x01;
  await assert.rejects(() => openSnapshotPack(tampered, keyBytes, { appScope: snapshot.appScope, storeId: snapshot.storeId, ontologyRid: snapshot.ontologyRid }),
    (e: unknown) => e instanceof InProcessFoundryError && ["CID_MISMATCH", "PACK_MALFORMED"].includes(e.code));

  // Rollback: a host that has seen a newer commit refuses the older pack.
  const newer = new InProcessFoundryHost({ keyBytes, storeId: "kaikei-pin-store" });
  await assert.rejects(
    createSnapshotPinner(newer, keyBytes, { broker: y.broker }).restore(first.packId, first.commitSeq + 1),
    codeOf("ROLLBACK_DETECTED"),
  );

  // A denied consent sends nothing and stores nothing.
  y.setDeny(true);
  const before = y.packs.size;
  await assert.rejects(createSnapshotPinner(host, keyBytes, { broker: y.broker }).pin(), /not approved/);
  assert.equal(y.packs.size, before);
});

test("descriptor operations for pinning match yataverse's Drive pack contract", async () => {
  const ops = packOperations();
  assert.deepEqual(ops.map((o) => [o.capability, o.service, o.operation, o.consent, o.endpoint.origin, o.endpoint.routes[0]!.method]), [
    ["yataverse.store", "awai.fs", "upload", "each-operation", "https://yataverse.com", "PUT"],
    ["yataverse.store", "awai.fs", "download", "each-operation", "https://yataverse.com", "GET"],
  ]);
  // The vendored client and codecs are byte-identical to the pinned yataverse commit.
  const provenance = JSON.parse(await readFile(join(vendorDir, "PROVENANCE.json"), "utf8"));
  for (const [path, digest] of Object.entries(provenance.files as Record<string, string>)) {
    const bytes = await readFile(join(vendorDir, path.replace(/^src\//, "")));
    assert.equal(sha256Hex(bytes), digest, path);
  }
});
