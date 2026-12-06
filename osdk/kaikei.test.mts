import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { KaikeiDomainError, KaikeiOntologyService } from "./domain-engine.mts";
import { InProcessFoundryError, InProcessFoundryHost, KAIKEI_ONTOLOGY_RID, VIRTUAL_ORIGIN } from "./in-process-foundry.mts";
import { KaikeiAuditRecord, KaikeiJournalEntry, KaikeiStatutoryExport, KaikeiTaxFilingDraft } from "./sdk/dist/index.js";
import { createKaikeiOsdkClient } from "./yataverse-client.mts";

test("compiled Kaikei ontology.json exposes 10 object types, 11 link types, and 14 non-destructive actions", () => {
  const { ontology } = JSON.parse(readFileSync(new URL("./ontology.json", import.meta.url), "utf8")) as {
    ontology: {
      objectTypes: Record<string, { objectType: { propertyTypes: Record<string, { displayMetadata?: { displayName?: string } }> } }>;
      linkTypes: Record<string, unknown>;
      actionTypes: Record<string, unknown>;
    };
  };
  assert.equal(Object.keys(ontology.objectTypes).length, 10);
  assert.equal(Object.keys(ontology.linkTypes).length, 11);
  assert.equal(Object.keys(ontology.actionTypes).length, 14);
  for (const [objKey, entry] of Object.entries(ontology.objectTypes)) {
    const names = Object.values(entry.objectType.propertyTypes).map((p) => p.displayMetadata?.displayName);
    assert.equal(new Set(names).size, names.length, `Duplicate property displayName in ${objKey}: ${names.join(",")}`);
  }
  for (const actionApiName of Object.keys(ontology.actionTypes)) {
    assert.ok(!actionApiName.includes("delete"), `Found destructive delete action ${actionApiName}`);
  }
});

test("Kaikei full lifecycle via official @osdk/client + AWAI-4171 / AWAI-4151 / AWAI-4076 negative controls", async () => {
  const keyBytes = randomBytes(32);
  const handle = await createKaikeiOsdkClient({
    mode: "in-process",
    hostOptions: { keyBytes, storeId: "kaikei-test-store" },
  });
  if (handle.mode !== "in-process") assert.fail("expected in-process mode");
  const svc = new KaikeiOntologyService(handle.client);
  const agent = { kind: "agent" as const, id: "bot:Itonami" };
  const human = { kind: "human" as const, id: "owner:jun" };

  await svc.createLedger({ ledgerId: "ledger-2025", fiscalYear: 2025, entityName: "Synthetic Studio", actor: agent });
  await svc.createAccount({
    accountId: "acct-cash",
    ledgerId: "ledger-2025",
    code: "101",
    nameJa: "現金",
    category: "current-asset",
    normalSide: "debit",
    taxCategory: "non-taxable",
    actor: agent,
  });
  await svc.createAccount({
    accountId: "acct-sales",
    ledgerId: "ledger-2025",
    code: "401",
    nameJa: "売上高",
    category: "revenue",
    normalSide: "credit",
    taxCategory: "taxable-10",
    actor: agent,
  });

  // Spec ⇔ implementation rules (kaikei-rules.mts, checked against kaikei.core by the conformance gate)
  await assert.rejects(
    () =>
      svc.createAccount({
        accountId: "acct-bad-side",
        ledgerId: "ledger-2025",
        code: "102",
        nameJa: "普通預金",
        category: "current-asset",
        normalSide: "credit",
        taxCategory: "non-taxable",
        actor: agent,
      }),
    (err: unknown) => err instanceof KaikeiDomainError && err.code === "ACCOUNT_NORMAL_SIDE_MISMATCH",
  );
  await assert.rejects(
    () =>
      svc.postJournalEntry({
        entryId: "je-food-2027",
        ledgerId: "ledger-2025",
        fiscalYear: 2025,
        entryDate: "2027-04-01",
        description: "軽減税率の確定していない日付",
        debitAccountId: "acct-cash",
        creditAccountId: "acct-sales",
        amountMinor: 1080,
        taxKind: "reduced-food",
        actor: agent,
      }),
    (err: unknown) => err instanceof KaikeiDomainError && err.code === "TAX_RATE_UNKNOWN",
  );

  await svc.postJournalEntry({
    entryId: "je-1",
    ledgerId: "ledger-2025",
    fiscalYear: 2025,
    entryDate: "2025-05-01",
    description: "合成売上計上",
    debitAccountId: "acct-cash",
    creditAccountId: "acct-sales",
    amountMinor: 11000,
    actor: agent,
  });

  // AWAI-4171 negative control 1: destructive deletion of posted journal entry MUST fail closed
  await assert.rejects(
    () => svc.deletePostedEntry({ ledgerId: "ledger-2025", entryId: "je-1", actor: agent }),
    (err: unknown) => err instanceof KaikeiDomainError && err.code === "POSTED_ENTRY_DELETE_FORBIDDEN",
  );

  // AWAI-4171 positive path: reversal card -> human-only approval -> append-only reversing entry
  const req = await svc.requestReversalApproval({
    ledgerId: "ledger-2025",
    originalEntryId: "je-1",
    reason: "誤記訂正",
    requestedBy: agent,
  });
  // Agent cannot grant approval
  await assert.rejects(
    () =>
      svc.approveAndReverseJournalEntry({
        ledgerId: "ledger-2025",
        originalEntryId: "je-1",
        reversalEntryId: "je-1-rev",
        reason: "誤記訂正",
        approvalId: req.approvalId,
        approver: agent,
      }),
    (err: unknown) => err instanceof KaikeiDomainError && err.code === "HUMAN_APPROVAL_REQUIRED",
  );
  // Args tampering rejected
  await assert.rejects(
    () =>
      svc.approveAndReverseJournalEntry({
        ledgerId: "ledger-2025",
        originalEntryId: "je-1",
        reversalEntryId: "je-1-rev",
        reason: "改ざん理由",
        approvalId: req.approvalId,
        approver: human,
      }),
    (err: unknown) => err instanceof KaikeiDomainError && err.code === "APPROVAL_ARGS_MISMATCH",
  );
  await svc.approveAndReverseJournalEntry({
    ledgerId: "ledger-2025",
    originalEntryId: "je-1",
    reversalEntryId: "je-1-rev",
    reason: "誤記訂正",
    approvalId: req.approvalId,
    approver: human,
  });

  const origAfter = await handle.client(KaikeiJournalEntry).fetchOne("je-1");
  const revAfter = await handle.client(KaikeiJournalEntry).fetchOne("je-1-rev");
  assert.equal(origAfter.status, "reversed");
  assert.equal(origAfter.reversedByEntryId, "je-1-rev");
  assert.equal(revAfter.reversalOfEntryId, "je-1");
  assert.equal(revAfter.debitAccountId, "acct-sales");
  assert.equal(revAfter.creditAccountId, "acct-cash");

  // AWAI-4171 ZB6-036: statutory export refuses masking, succeeds unmasked
  await assert.rejects(
    () =>
      svc.exportStatutoryLedger({
        exportId: "exp-masked",
        ledgerId: "ledger-2025",
        fiscalYear: 2025,
        format: "e-tax-csv",
        maskCounterparties: true,
        actor: human,
      }),
    (err: unknown) => err instanceof KaikeiDomainError && err.code === "STATUTORY_MASKING_FORBIDDEN",
  );
  const exp = await svc.exportStatutoryLedger({
    exportId: "exp-1",
    ledgerId: "ledger-2025",
    fiscalYear: 2025,
    format: "e-tax-csv",
    actor: human,
  });
  assert.equal(exp.entryCount, 2);
  assert.equal(exp.unmaskedStatutoryFields, true);
  const expObj = await handle.client(KaikeiStatutoryExport).fetchOne("exp-1");
  assert.equal(expObj.unmaskedStatutoryFields, true);

  // AWAI-4076: 2025 vs 2026 separation, maker != approver, no auto-submit
  await svc.createTaxFilingDraft({
    filingId: "tax-2025",
    ledgerId: "ledger-2025",
    fiscalYear: 2025,
    taxType: "blue-return",
    grossIncomeMinor: 1000000,
    deductionsMinor: 650000,
    estimatedTaxMinor: 17500,
    preparedBy: human,
  });
  await svc.createTaxFilingDraft({
    filingId: "tax-2026",
    ledgerId: "ledger-2025",
    fiscalYear: 2026,
    taxType: "blue-return",
    grossIncomeMinor: 200000,
    deductionsMinor: 100000,
    estimatedTaxMinor: 5000,
    preparedBy: agent,
  });
  await assert.rejects(
    () => svc.approveManualTaxFiling({ filingId: "tax-2025", approver: human, manualChecklistCompleted: true }),
    (err: unknown) => err instanceof KaikeiDomainError && err.code === "MAKER_APPROVER_SEPARATION",
  );
  await assert.rejects(
    () =>
      svc.approveManualTaxFiling({
        filingId: "tax-2026",
        approver: human,
        manualChecklistCompleted: true,
        autoSubmitRequested: true,
      }),
    (err: unknown) => err instanceof KaikeiDomainError && err.code === "AUTO_SUBMIT_FORBIDDEN",
  );
  await svc.approveManualTaxFiling({ filingId: "tax-2026", approver: human, manualChecklistCompleted: true });
  const draft2025 = await handle.client(KaikeiTaxFilingDraft).fetchOne("tax-2025");
  const draft2026 = await handle.client(KaikeiTaxFilingDraft).fetchOne("tax-2026");
  assert.equal(draft2025.status, "draft");
  assert.equal(draft2026.status, "approved-for-manual-submit");
  assert.equal(draft2026.autoSubmitProhibited, true);

  await assert.rejects(
    () =>
      svc.registerEvidence({
        evidenceId: "ev-bad-reg",
        ledgerId: "ledger-2025",
        fiscalYear: 2025,
        docKind: "invoice",
        fileName: "synthetic-invoice.pdf",
        sha256: "b".repeat(64),
        byteLength: 2048,
        issuerRegistrationNo: "T123456789012",
        actor: agent,
      }),
    (err: unknown) => err instanceof KaikeiDomainError && err.code === "INVALID_REGISTRATION_NUMBER",
  );

  // AWAI-4151: evidence retention across ledger reset + screen state separation
  await svc.registerEvidence({
    evidenceId: "ev-1",
    ledgerId: "ledger-2025",
    fiscalYear: 2025,
    docKind: "receipt",
    fileName: "synthetic-receipt.pdf",
    sha256: "a".repeat(64),
    byteLength: 4096,
    storageState: "missing-local",
    actor: agent,
  });
  const retained = await svc.resetLedgerWorkspace({ ledgerId: "ledger-2025", approver: human, reauthVerified: true });
  assert.ok(retained.retainedAudits >= 5);
  assert.equal(retained.retainedTaxDrafts, 2);
  assert.equal(retained.retainedEvidence, 1);

  const screen = await svc.buildScreenState("kaikei.journal", "ledger-2025");
  assert.equal(screen["screen/status"], "ready");
  assert.ok(screen.disabledOps.some((d) => d.op === "kaikei.journal.delete"));
  assert.equal(handle.host.getNetworkAttemptCount(), 0);
});

test("AWAI-4003 addendum v0.2: AEAD, CID, anti-rollback, virtual origin, and loopback safety negative controls", async () => {
  const keyBytes = randomBytes(32);
  const host = new InProcessFoundryHost({ keyBytes, storeId: "kaikei-sec-store" });
  const clientHandle = await createKaikeiOsdkClient({ mode: "in-process", hostOptions: { keyBytes, storeId: "kaikei-sec-store" } });
  if (clientHandle.mode !== "in-process") assert.fail("expected in-process mode");
  const svc = new KaikeiOntologyService(clientHandle.client);
  await svc.createLedger({ ledgerId: "l-sec", fiscalYear: 2025, entityName: "Sec", actor: { kind: "agent", id: "bot:Itonami" } });

  // Snapshot + reload preserves data cleanly
  const snap = clientHandle.host.exportEncryptedSnapshot();
  const reloaded = new InProcessFoundryHost({ keyBytes, storeId: "kaikei-sec-store" });
  await reloaded.restoreEncryptedSnapshot(snap, keyBytes, snap.commitSeq);
  assert.equal(reloaded.readRow("KaikeiLedger", "l-sec")?.entityName, "Sec");

  // Wrong key fails closed
  await assert.rejects(
    () => reloaded.restoreEncryptedSnapshot(snap, randomBytes(32), snap.commitSeq),
    (err: unknown) => err instanceof InProcessFoundryError && err.code === "KEY_MISSING_OR_MISMATCH",
  );

  // Rollback commit seq fails closed
  await assert.rejects(
    () => reloaded.restoreEncryptedSnapshot({ ...snap, commitSeq: snap.commitSeq - 1 }, keyBytes, snap.commitSeq),
    (err: unknown) => err instanceof InProcessFoundryError && err.code === "ROLLBACK_DETECTED",
  );

  // CID tamper fails closed & preserves existing store
  const raw = reloaded.getRawEntryCopy("KaikeiLedger", "l-sec")!;
  reloaded.overwriteRawEntryForTest("KaikeiLedger", "l-sec", { ...raw, cid: "cid:sha256:tampered" });
  // Rows stay decrypted in memory; a tampered durable entry is refused when it is restored.
  const tamperedSnap = reloaded.exportEncryptedSnapshot();
  await assert.rejects(
    () => new InProcessFoundryHost({ keyBytes, storeId: "kaikei-sec-store" }).restoreEncryptedSnapshot(tamperedSnap, keyBytes),
    (err: unknown) => err instanceof InProcessFoundryError && err.code === "CID_MISMATCH",
  );

  // Negative control: non-virtual origin attempt is blocked and counted
  await assert.rejects(
    () => host.fetchFn("https://evil.example.invalid/api/v2/ontologies"),
    (err: unknown) => err instanceof InProcessFoundryError && err.code === "EXTERNAL_NETWORK_FORBIDDEN",
  );
  assert.equal(host.getNetworkAttemptCount(), 1);

  // Wrong RID inside virtual origin fails closed
  const badRidRes = await host.fetchFn(`${VIRTUAL_ORIGIN}/api/v2/ontologies/${KAIKEI_ONTOLOGY_RID}-wrong/objects/KaikeiLedger`);
  assert.equal(badRidRes.status, 404);

  // Loopback client refuses real-PII path and non-loopback URLs
  await assert.rejects(
    () => createKaikeiOsdkClient({ mode: "yataverse-loopback", syntheticConformanceOnly: false }),
    (err: unknown) => err instanceof InProcessFoundryError && err.code === "REAL_PII_ON_LOOPBACK_FORBIDDEN",
  );
  await assert.rejects(
    () =>
      createKaikeiOsdkClient({
        mode: "yataverse-loopback",
        syntheticConformanceOnly: true,
        loopbackUrl: "https://remote.example.com:8788",
      }),
    (err: unknown) => err instanceof InProcessFoundryError && err.code === "NON_LOOPBACK_REFUSED",
  );

  // Audit trail query works via official @osdk/client
  const audits = await clientHandle.client(KaikeiAuditRecord).where({ ledgerId: { $eq: "l-sec" } }).fetchPage();
  assert.equal(audits.data.length, 1);
});
