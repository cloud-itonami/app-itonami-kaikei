import { createHash, randomUUID } from "node:crypto";
import type { Client } from "@osdk/client";
import {
  KaikeiApprovalCard,
  KaikeiAuditRecord,
  KaikeiEvidenceDocument,
  KaikeiJournalEntry,
  KaikeiLedger,
  KaikeiStatutoryExport,
  KaikeiTaxFilingDraft,
  createKaikeiAccount,
  createKaikeiLedger,
  createTaxFilingDraft,
  decideKaikeiApproval,
  markJournalEntryReversed,
  recordJournalEntry,
  recordKaikeiAudit,
  recordStatutoryExport,
  registerEvidenceDocument,
  requestKaikeiApproval,
  updateKaikeiLedger,
  updateTaxFilingDraft,
} from "./sdk/dist/index.js";
import { KAIKEI_ONTOLOGY_ID } from "./in-process-foundry.mts";
import {
  consumptionRateBps,
  isRegistrationNumber,
  journalAmountValid,
  normalSideOf,
  yyyymmdd,
  type AccountClass,
  type NormalSide,
  type TaxKind,
} from "./kaikei-rules.mts";

import {
  KAIKEI_ACTION_POLICIES,
  KAIKEI_FORBIDDEN_OPS,
  KAIKEI_ONTOLOGY_API_NAME,
  KAIKEI_SCREEN_IDS,
  KAIKEI_SCREEN_LABELS,
  deriveOntologyOperations,
  type ActionPolicy,
  type ActorKind,
  type CompiledOntologyIr,
  type ConfirmMode,
  type ForbiddenOperationContract,
  type KaikeiActionApiName,
  type KaikeiActor,
  type KaikeiOperationName,
  type KaikeiScreenId,
  type OperationContract,
  type ParameterContract,
  type ParameterDataType,
  type ParameterOption,
  type ScreenStatus,
} from "./domain-contracts.mts";

export {
  KAIKEI_ACTION_POLICIES,
  KAIKEI_FORBIDDEN_OPS,
  KAIKEI_ONTOLOGY_API_NAME,
  KAIKEI_SCREEN_IDS,
  KAIKEI_SCREEN_LABELS,
  deriveOntologyOperations,
  type ActionPolicy,
  type ActorKind,
  type CompiledOntologyIr,
  type ConfirmMode,
  type ForbiddenOperationContract,
  type KaikeiActionApiName,
  type KaikeiActor,
  type KaikeiOperationName,
  type KaikeiScreenId,
  type OperationContract,
  type ParameterContract,
  type ParameterDataType,
  type ParameterOption,
  type ScreenStatus,
};

export class KaikeiDomainError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "KaikeiDomainError";
    this.code = code;
  }
}

export interface KaikeiScreenState {
  "screen/id": KaikeiScreenId;
  "screen/status": ScreenStatus;
  ops: string[];
  disabledOps: Array<{ op: string; disabledReason: string }>;
  pendingApprovals: Array<{
    approvalId: string;
    op: string;
    confirmMode: string;
    honestDisclosure: string;
  }>;
  data: Record<string, unknown>;
  ontologyApiName: string;
}

function canonicalSha256(value: unknown): string {
  const sort = (v: unknown): string => {
    if (v === null || typeof v !== "object") return JSON.stringify(v);
    if (Array.isArray(v)) return `[${v.map(sort).join(",")}]`;
    const keys = Object.keys(v as Record<string, unknown>).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${sort((v as Record<string, unknown>)[k])}`).join(",")}}`;
  };
  return createHash("sha256").update(sort(value)).digest("hex");
}

function assertActor(actor: KaikeiActor): void {
  if (actor.kind !== "human" && actor.kind !== "agent") {
    throw new KaikeiDomainError("INVALID_ACTOR_KIND", `actor.kind must be human|agent, got ${String(actor.kind)}`);
  }
  if (!actor.id || !actor.id.trim()) {
    throw new KaikeiDomainError("INVALID_ACTOR_ID", "actor.id is required");
  }
}

export class KaikeiOntologyService {
  private readonly client: Client;
  private auditSeq = 0;

  constructor(client: Client) {
    this.client = client;
  }

  private async appendAudit(params: {
    ledgerId: string;
    op: string;
    actionApiName: string;
    targetObjectApiName: string;
    targetObjectId: string;
    args: unknown;
    actor: KaikeiActor;
    approvalId?: string;
    outcome: "applied" | "rejected" | "approval-requested";
    summary: string;
  }): Promise<string> {
    this.auditSeq += 1;
    const auditId = `aud-${this.auditSeq}-${randomUUID().slice(0, 8)}`;
    await this.client(recordKaikeiAudit).applyAction(
      {
        auditId,
        ledgerId: params.ledgerId,
        seq: this.auditSeq,
        op: params.op,
        actionApiName: params.actionApiName,
        targetObjectApiName: params.targetObjectApiName,
        targetObjectId: params.targetObjectId,
        argsSha256: canonicalSha256(params.args),
        actorKind: params.actor.kind,
        actorId: params.actor.id,
        approvalId: params.approvalId ?? "none",
        outcome: params.outcome,
        summary: params.summary,
        retainedOnReset: true,
        recordedAt: new Date().toISOString(),
      },
      { $returnEdits: true },
    );
    return auditId;
  }

  async createLedger(input: {
    ledgerId: string;
    fiscalYear: number;
    entityName: string;
    currency?: string;
    accountingStandard?: string;
    actor: KaikeiActor;
  }): Promise<void> {
    assertActor(input.actor);
    const params = {
      ledgerId: input.ledgerId,
      fiscalYear: input.fiscalYear,
      entityName: input.entityName,
      currency: input.currency ?? "JPY",
      accountingStandard: input.accountingStandard ?? "J-GAAP",
      status: "active",
      lastSeq: 0,
      retentionBoundaryPolicy: "AWAI-4151:retain-audit-tax-and-evidence-originals",
      updatedAt: new Date().toISOString(),
    };
    await this.client(createKaikeiLedger).applyAction(params, { $validateOnly: true });
    await this.client(createKaikeiLedger).applyAction(params, { $returnEdits: true });
    await this.appendAudit({
      ledgerId: input.ledgerId,
      op: "kaikei.ledger.create",
      actionApiName: "create-kaikei-ledger",
      targetObjectApiName: "KaikeiLedger",
      targetObjectId: input.ledgerId,
      args: params,
      actor: input.actor,
      outcome: "applied",
      summary: `Ledger ${input.ledgerId} (FY${input.fiscalYear}) created`,
    });
  }

  async createAccount(input: {
    accountId: string;
    ledgerId: string;
    code: string;
    nameJa: string;
    category: AccountClass;
    normalSide: NormalSide;
    taxCategory: string;
    actor: KaikeiActor;
  }): Promise<void> {
    assertActor(input.actor);
    if (normalSideOf(input.category) !== input.normalSide) {
      throw new KaikeiDomainError(
        "ACCOUNT_NORMAL_SIDE_MISMATCH",
        `${input.category} accounts are ${normalSideOf(input.category)}-normal (kaikei.core/normal-sign)`,
      );
    }
    const params = {
      accountId: input.accountId,
      ledgerId: input.ledgerId,
      code: input.code,
      nameJa: input.nameJa,
      category: input.category,
      normalSide: input.normalSide,
      taxCategory: input.taxCategory,
      active: true,
    };
    await this.client(createKaikeiAccount).applyAction(params, { $validateOnly: true });
    await this.client(createKaikeiAccount).applyAction(params, { $returnEdits: true });
    await this.appendAudit({
      ledgerId: input.ledgerId,
      op: "kaikei.account.create",
      actionApiName: "create-kaikei-account",
      targetObjectApiName: "KaikeiAccount",
      targetObjectId: input.accountId,
      args: params,
      actor: input.actor,
      outcome: "applied",
      summary: `Account ${input.code} (${input.nameJa}) created`,
    });
  }

  async postJournalEntry(input: {
    entryId: string;
    ledgerId: string;
    fiscalYear: number;
    entryDate: string;
    description: string;
    debitAccountId: string;
    creditAccountId: string;
    amountMinor: number;
    currency?: string;
    taxRateBps?: number;
    taxKind?: TaxKind;
    evidenceIds?: string[];
    actor: KaikeiActor;
  }): Promise<void> {
    assertActor(input.actor);
    if (input.debitAccountId === input.creditAccountId) {
      throw new KaikeiDomainError("SAME_DEBIT_CREDIT", "Debit and credit accounts must be distinct");
    }
    if (!journalAmountValid(input.amountMinor)) {
      throw new KaikeiDomainError("INVALID_AMOUNT", "amountMinor must be a positive integer");
    }
    // Without an explicit rate, the rate is the one in force on the entry date
    // (kaikei.core/consumption-rate), not a fixed 10%.
    const taxRateBps = input.taxRateBps ?? consumptionRateBps(yyyymmdd(input.entryDate), input.taxKind ?? "standard");
    if (taxRateBps === null) {
      throw new KaikeiDomainError(
        "TAX_RATE_UNKNOWN",
        `No confirmed ${input.taxKind ?? "standard"} rate for ${input.entryDate}; pass taxRateBps explicitly`,
      );
    }
    const ledger = await this.client(KaikeiLedger).fetchOne(input.ledgerId);
    if (ledger.fiscalYear !== input.fiscalYear) {
      throw new KaikeiDomainError(
        "FISCAL_YEAR_MISMATCH",
        `Entry fiscalYear ${input.fiscalYear} does not match ledger FY${ledger.fiscalYear}`,
      );
    }
    const now = new Date().toISOString();
    const params = {
      entryId: input.entryId,
      ledgerId: input.ledgerId,
      fiscalYear: input.fiscalYear,
      entryDate: input.entryDate,
      description: input.description,
      debitAccountId: input.debitAccountId,
      creditAccountId: input.creditAccountId,
      amountMinor: input.amountMinor,
      currency: input.currency ?? "JPY",
      taxRateBps,
      status: "posted",
      reversalOfEntryId: "",
      reversedByEntryId: "",
      evidenceIdsJson: JSON.stringify(input.evidenceIds ?? []),
      createdByKind: input.actor.kind,
      createdById: input.actor.id,
      createdAt: now,
      updatedAt: now,
    };
    await this.client(recordJournalEntry).applyAction(params, { $validateOnly: true });
    await this.client(recordJournalEntry).applyAction(params, { $returnEdits: true });
    await this.appendAudit({
      ledgerId: input.ledgerId,
      op: "kaikei.journal.post",
      actionApiName: "record-journal-entry",
      targetObjectApiName: "KaikeiJournalEntry",
      targetObjectId: input.entryId,
      args: params,
      actor: input.actor,
      outcome: "applied",
      summary: `Posted journal entry ${input.entryId} (${input.amountMinor} ${params.currency})`,
    });
  }

  /**
   * AWAI-4171 (ZB6-033 / ZB6-035): Posted journal entries MUST NEVER be silently deleted.
   * Always records a rejected audit row and throws POSTED_ENTRY_DELETE_FORBIDDEN.
   */
  async deletePostedEntry(input: { ledgerId: string; entryId: string; actor: KaikeiActor }): Promise<never> {
    assertActor(input.actor);
    await this.appendAudit({
      ledgerId: input.ledgerId,
      op: "kaikei.journal.delete",
      actionApiName: "forbid-posted-entry-delete",
      targetObjectApiName: "KaikeiJournalEntry",
      targetObjectId: input.entryId,
      args: { ledgerId: input.ledgerId, entryId: input.entryId },
      actor: input.actor,
      outcome: "rejected",
      summary: `Blocked destructive deletion of posted journal entry ${input.entryId}; use reversal/void (AWAI-4171)`,
    });
    throw new KaikeiDomainError(
      "POSTED_ENTRY_DELETE_FORBIDDEN",
      `確定仕訳 ${input.entryId} の無痕跡削除は禁止されています。反対仕訳/void (kaikei.journal.reverse) を使用してください (AWAI-4171)。`,
    );
  }

  async requestReversalApproval(input: {
    ledgerId: string;
    originalEntryId: string;
    reason: string;
    requestedBy: KaikeiActor;
  }): Promise<{ approvalId: string; argsSha256: string; dryRunSummary: Record<string, unknown> }> {
    assertActor(input.requestedBy);
    const original = await this.client(KaikeiJournalEntry).fetchOne(input.originalEntryId);
    if (original.status === "reversed" || original.reversedByEntryId) {
      throw new KaikeiDomainError("ALREADY_REVERSED", `Entry ${input.originalEntryId} is already reversed`);
    }
    const policy = KAIKEI_ACTION_POLICIES["mark-journal-entry-reversed"];
    const op = policy.op;
    const boundArgs = {
      ledgerId: input.ledgerId,
      originalEntryId: input.originalEntryId,
      reason: input.reason,
    };
    const argsSha256 = canonicalSha256(boundArgs);
    const approvalId = `apr-${randomUUID().slice(0, 12)}`;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 5 * 60_000).toISOString();
    const dryRunSummary = {
      originalEntryId: input.originalEntryId,
      swapDebitAccountId: original.creditAccountId,
      swapCreditAccountId: original.debitAccountId,
      amountMinor: original.amountMinor,
      reason: input.reason,
      disclosure: policy.disclosure,
    };

    const cardParams = {
      approvalId,
      ledgerId: input.ledgerId,
      op,
      targetObjectApiName: "KaikeiJournalEntry",
      targetObjectId: input.originalEntryId,
      argsSha256,
      confirmMode: policy.confirmMode,
      requestedByKind: input.requestedBy.kind,
      requestedById: input.requestedBy.id,
      decidedByHumanId: "",
      status: "pending",
      honestDisclosure: String(dryRunSummary.disclosure),
      dryRunSummaryJson: JSON.stringify(dryRunSummary),
      createdAt: now.toISOString(),
      expiresAt,
    };
    await this.client(requestKaikeiApproval).applyAction(cardParams, { $validateOnly: true });
    await this.client(requestKaikeiApproval).applyAction(cardParams, { $returnEdits: true });
    await this.appendAudit({
      ledgerId: input.ledgerId,
      op,
      actionApiName: "request-kaikei-approval",
      targetObjectApiName: "KaikeiApprovalCard",
      targetObjectId: approvalId,
      args: boundArgs,
      actor: input.requestedBy,
      approvalId,
      outcome: "approval-requested",
      summary: `Requested human approval for reversal of ${input.originalEntryId}`,
    });
    return { approvalId, argsSha256, dryRunSummary };
  }

  async approveAndReverseJournalEntry(input: {
    ledgerId: string;
    originalEntryId: string;
    reversalEntryId: string;
    reason: string;
    approvalId: string;
    approver: KaikeiActor;
  }): Promise<void> {
    assertActor(input.approver);
    if (input.approver.kind !== "human") {
      throw new KaikeiDomainError("HUMAN_APPROVAL_REQUIRED", "Only a human actor may grant Kaikei approval cards");
    }
    const card = await this.client(KaikeiApprovalCard).fetchOne(input.approvalId);
    if (card.status !== "pending") {
      throw new KaikeiDomainError("APPROVAL_NOT_PENDING", `Approval ${input.approvalId} status is ${card.status}`);
    }
    if (card.expiresAt && Date.parse(card.expiresAt) < Date.now()) {
      throw new KaikeiDomainError("APPROVAL_EXPIRED", `Approval ${input.approvalId} has expired`);
    }
    const expectedHash = canonicalSha256({
      ledgerId: input.ledgerId,
      originalEntryId: input.originalEntryId,
      reason: input.reason,
    });
    if (card.argsSha256 !== expectedHash) {
      throw new KaikeiDomainError("APPROVAL_ARGS_MISMATCH", "Approval token args hash mismatch (AWAI-4152)");
    }

    const original = await this.client(KaikeiJournalEntry).fetchOne(input.originalEntryId);
    const now = new Date().toISOString();
    // 1) Mark approval granted (single use)
    await this.client(decideKaikeiApproval).applyAction(
      {
        objectToModifyParameter: card,
        status: "granted-consumed",
        decidedByHumanId: input.approver.id,
      },
      { $returnEdits: true },
    );
    // 2) Append reversing journal entry (swapping debit/credit)
    const revParams = {
      entryId: input.reversalEntryId,
      ledgerId: input.ledgerId,
      fiscalYear: original.fiscalYear,
      entryDate: original.entryDate,
      description: `[反対仕訳] ${original.description ?? ""} (${input.reason})`,
      debitAccountId: original.creditAccountId,
      creditAccountId: original.debitAccountId,
      amountMinor: original.amountMinor,
      currency: original.currency,
      taxRateBps: original.taxRateBps,
      status: "reversal",
      reversalOfEntryId: original.entryId,
      reversedByEntryId: "",
      evidenceIdsJson: original.evidenceIdsJson ?? "[]",
      createdByKind: input.approver.kind,
      createdById: input.approver.id,
      createdAt: now,
      updatedAt: now,
    };
    await this.client(recordJournalEntry).applyAction(revParams, { $validateOnly: true });
    await this.client(recordJournalEntry).applyAction(revParams, { $returnEdits: true });
    // 3) Mark original entry reversed (preserving history)
    await this.client(markJournalEntryReversed).applyAction(
      {
        objectToModifyParameter: original,
        status: "reversed",
        reversedByEntryId: input.reversalEntryId,
        updatedAt: now,
      },
      { $returnEdits: true },
    );
    await this.appendAudit({
      ledgerId: input.ledgerId,
      op: "kaikei.journal.reverse",
      actionApiName: "mark-journal-entry-reversed",
      targetObjectApiName: "KaikeiJournalEntry",
      targetObjectId: input.originalEntryId,
      args: { originalEntryId: input.originalEntryId, reversalEntryId: input.reversalEntryId },
      actor: input.approver,
      approvalId: input.approvalId,
      outcome: "applied",
      summary: `Reversed ${input.originalEntryId} via append-only entry ${input.reversalEntryId}`,
    });
  }

  async registerEvidence(input: {
    evidenceId: string;
    ledgerId: string;
    fiscalYear: number;
    docKind: "receipt" | "invoice" | "statement";
    fileName: string;
    sha256: string;
    byteLength: number;
    storageState?: "present-local" | "missing-local";
    issuerRegistrationNo?: string;
    invoiceMatchStatus?: "offline-verified" | "unverified" | "not-applicable";
    actor: KaikeiActor;
  }): Promise<void> {
    assertActor(input.actor);
    if (!/^[0-9a-f]{64}$/i.test(input.sha256)) {
      throw new KaikeiDomainError("INVALID_EVIDENCE_SHA256", "Fail-closed: evidence sha256 must be 64 hex chars");
    }
    if (input.issuerRegistrationNo && !isRegistrationNumber(input.issuerRegistrationNo)) {
      throw new KaikeiDomainError(
        "INVALID_REGISTRATION_NUMBER",
        "issuerRegistrationNo must be T + 13 digits (kaikei.core/registration-format?)",
      );
    }
    const params = {
      evidenceId: input.evidenceId,
      ledgerId: input.ledgerId,
      fiscalYear: input.fiscalYear,
      docKind: input.docKind,
      fileName: input.fileName,
      sha256: input.sha256.toLowerCase(),
      byteLength: input.byteLength,
      storageState: input.storageState ?? "present-local",
      issuerRegistrationNo: input.issuerRegistrationNo ?? "",
      invoiceMatchStatus: input.invoiceMatchStatus ?? "not-applicable",
      retainedOnLedgerReset: true,
      recordedAt: new Date().toISOString(),
    };
    await this.client(registerEvidenceDocument).applyAction(params, { $validateOnly: true });
    await this.client(registerEvidenceDocument).applyAction(params, { $returnEdits: true });
    await this.appendAudit({
      ledgerId: input.ledgerId,
      op: "kaikei.evidence.register",
      actionApiName: "register-evidence-document",
      targetObjectApiName: "KaikeiEvidenceDocument",
      targetObjectId: input.evidenceId,
      args: params,
      actor: input.actor,
      outcome: "applied",
      summary: `Registered evidence ${input.evidenceId} (sha256=${params.sha256.slice(0, 12)}…)`,
    });
  }

  async createTaxFilingDraft(input: {
    filingId: string;
    ledgerId: string;
    fiscalYear: number;
    taxType: string;
    grossIncomeMinor: number;
    deductionsMinor: number;
    estimatedTaxMinor: number;
    preparedBy: KaikeiActor;
  }): Promise<void> {
    assertActor(input.preparedBy);
    const params = {
      filingId: input.filingId,
      ledgerId: input.ledgerId,
      fiscalYear: input.fiscalYear,
      taxType: input.taxType,
      grossIncomeMinor: input.grossIncomeMinor,
      deductionsMinor: input.deductionsMinor,
      estimatedTaxMinor: input.estimatedTaxMinor,
      status: "draft",
      preparedByKind: input.preparedBy.kind,
      preparedById: input.preparedBy.id,
      approvedByHumanId: "",
      manualChecklistCompleted: false,
      autoSubmitProhibited: true,
      updatedAt: new Date().toISOString(),
    };
    await this.client(createTaxFilingDraft).applyAction(params, { $validateOnly: true });
    await this.client(createTaxFilingDraft).applyAction(params, { $returnEdits: true });
    await this.appendAudit({
      ledgerId: input.ledgerId,
      op: "kaikei.tax.draft.create",
      actionApiName: "create-tax-filing-draft",
      targetObjectApiName: "KaikeiTaxFilingDraft",
      targetObjectId: input.filingId,
      args: params,
      actor: input.preparedBy,
      outcome: "applied",
      summary: `Created FY${input.fiscalYear} tax draft ${input.filingId} (autoSubmitProhibited=true)`,
    });
  }

  async approveManualTaxFiling(input: {
    filingId: string;
    approver: KaikeiActor;
    manualChecklistCompleted: boolean;
    autoSubmitRequested?: boolean;
  }): Promise<void> {
    assertActor(input.approver);
    if (input.autoSubmitRequested) {
      throw new KaikeiDomainError("AUTO_SUBMIT_FORBIDDEN", "自動提出・代理署名は禁止されています（AWAI-4076）。");
    }
    if (input.approver.kind !== "human") {
      throw new KaikeiDomainError("HUMAN_APPROVAL_REQUIRED", "Tax filing approval requires human confirmation");
    }
    const draft = await this.client(KaikeiTaxFilingDraft).fetchOne(input.filingId);
    if (draft.preparedById === input.approver.id && draft.preparedByKind === "human") {
      throw new KaikeiDomainError("MAKER_APPROVER_SEPARATION", "作成者と承認者は分離する必要があります（AWAI-4076）。");
    }
    if (!input.manualChecklistCompleted) {
      throw new KaikeiDomainError("MANUAL_CHECKLIST_INCOMPLETE", "本人の手動提出チェックリスト完了が必要です。");
    }
    await this.client(updateTaxFilingDraft).applyAction(
      {
        objectToModifyParameter: draft,
        status: "approved-for-manual-submit",
        approvedByHumanId: input.approver.id,
        manualChecklistCompleted: true,
        autoSubmitProhibited: true,
        updatedAt: new Date().toISOString(),
      },
      { $returnEdits: true },
    );
    await this.appendAudit({
      ledgerId: draft.ledgerId ?? "",
      op: "kaikei.tax.approve-manual-submit",
      actionApiName: "update-tax-filing-draft",
      targetObjectApiName: "KaikeiTaxFilingDraft",
      targetObjectId: input.filingId,
      args: { filingId: input.filingId, approverId: input.approver.id },
      actor: input.approver,
      outcome: "applied",
      summary: `Human approved FY${draft.fiscalYear} manual filing checklist for ${input.filingId}`,
    });
  }

  /** AWAI-4151: Resetting ledger workspace preserves audit records, tax drafts, and retained evidence metadata. */
  async resetLedgerWorkspace(input: {
    ledgerId: string;
    approver: KaikeiActor;
    reauthVerified: boolean;
  }): Promise<{ retainedAudits: number; retainedTaxDrafts: number; retainedEvidence: number }> {
    assertActor(input.approver);
    if (input.approver.kind !== "human" || !input.reauthVerified) {
      throw new KaikeiDomainError("REAUTH_REQUIRED", "Ledger reset requires human card+reauth confirmation (AWAI-4151)");
    }
    const ledger = await this.client(KaikeiLedger).fetchOne(input.ledgerId);
    await this.client(updateKaikeiLedger).applyAction(
      {
        objectToModifyParameter: ledger,
        status: "reset-retained-history",
        updatedAt: new Date().toISOString(),
      },
      { $returnEdits: true },
    );
    await this.appendAudit({
      ledgerId: input.ledgerId,
      op: "kaikei.ledger.reset",
      actionApiName: "update-kaikei-ledger",
      targetObjectApiName: "KaikeiLedger",
      targetObjectId: input.ledgerId,
      args: { ledgerId: input.ledgerId },
      actor: input.approver,
      outcome: "applied",
      summary: "Ledger working state reset while preserving audit, tax drafts, and evidence originals (AWAI-4151)",
    });

    const [audits, drafts, evidence] = await Promise.all([
      this.client(KaikeiAuditRecord).where({ ledgerId: { $eq: input.ledgerId }, retainedOnReset: { $eq: true } }).fetchPage(),
      this.client(KaikeiTaxFilingDraft).where({ ledgerId: { $eq: input.ledgerId } }).fetchPage(),
      this.client(KaikeiEvidenceDocument)
        .where({ ledgerId: { $eq: input.ledgerId }, retainedOnLedgerReset: { $eq: true } })
        .fetchPage(),
    ]);
    return {
      retainedAudits: audits.data.length,
      retainedTaxDrafts: drafts.data.length,
      retainedEvidence: evidence.data.length,
    };
  }

  /** AWAI-4171 (ZB6-036): Statutory export MUST NOT mask required statutory ledger/tax fields. */
  async exportStatutoryLedger(input: {
    exportId: string;
    ledgerId: string;
    fiscalYear: number;
    format: "e-tax-csv" | "statutory-ledger-json";
    maskCounterparties?: boolean;
    actor: KaikeiActor;
  }): Promise<{ entryCount: number; sha256: string; unmaskedStatutoryFields: true }> {
    assertActor(input.actor);
    if (input.maskCounterparties) {
      throw new KaikeiDomainError(
        "STATUTORY_MASKING_FORBIDDEN",
        "法定エクスポートで取引先・摘要等の法定項目をマスクすることは禁止されています（AWAI-4171 ZB6-036）。",
      );
    }
    const entries = await this.client(KaikeiJournalEntry)
      .where({ ledgerId: { $eq: input.ledgerId }, fiscalYear: { $eq: input.fiscalYear } })
      .fetchPage();
    const digest = canonicalSha256(
      entries.data.map((e) => ({
        entryId: e.entryId,
        entryDate: e.entryDate,
        description: e.description,
        amountMinor: e.amountMinor,
        status: e.status,
      })),
    );
    const params = {
      exportId: input.exportId,
      ledgerId: input.ledgerId,
      fiscalYear: input.fiscalYear,
      format: input.format,
      unmaskedStatutoryFields: true,
      entryCount: entries.data.length,
      sha256: digest,
      exportedByKind: input.actor.kind,
      exportedAt: new Date().toISOString(),
    };
    await this.client(recordStatutoryExport).applyAction(params, { $validateOnly: true });
    await this.client(recordStatutoryExport).applyAction(params, { $returnEdits: true });
    await this.appendAudit({
      ledgerId: input.ledgerId,
      op: "kaikei.export.statutory",
      actionApiName: "record-statutory-export",
      targetObjectApiName: "KaikeiStatutoryExport",
      targetObjectId: input.exportId,
      args: params,
      actor: input.actor,
      outcome: "applied",
      summary: `Exported unmasked statutory ledger (${entries.data.length} rows, FY${input.fiscalYear})`,
    });
    return { entryCount: entries.data.length, sha256: digest, unmaskedStatutoryFields: true };
  }

  async buildScreenState(
    screenId: KaikeiScreenState["screen/id"],
    ledgerId: string,
  ): Promise<KaikeiScreenState> {
    const [entriesPage, approvalsPage, draftsPage, evidencePage] = await Promise.all([
      this.client(KaikeiJournalEntry).where({ ledgerId: { $eq: ledgerId } }).fetchPage(),
      this.client(KaikeiApprovalCard).where({ ledgerId: { $eq: ledgerId }, status: { $eq: "pending" } }).fetchPage(),
      this.client(KaikeiTaxFilingDraft).where({ ledgerId: { $eq: ledgerId } }).fetchPage(),
      this.client(KaikeiEvidenceDocument).where({ ledgerId: { $eq: ledgerId } }).fetchPage(),
    ]);
    const hasRows =
      entriesPage.data.length > 0 || draftsPage.data.length > 0 || evidencePage.data.length > 0;
    return {
      "screen/id": screenId,
      "screen/status": hasRows ? "ready" : "empty",
      ops: [
        KAIKEI_ACTION_POLICIES["record-journal-entry"].op,
        KAIKEI_ACTION_POLICIES["mark-journal-entry-reversed"].op,
        KAIKEI_ACTION_POLICIES["update-tax-filing-draft"].op,
        KAIKEI_ACTION_POLICIES["record-statutory-export"].op,
      ],
      disabledOps: KAIKEI_FORBIDDEN_OPS.map(({ op, disabledReason }) => ({ op, disabledReason })),
      pendingApprovals: approvalsPage.data.map((a) => ({
        approvalId: a.approvalId,
        op: a.op ?? "",
        confirmMode: a.confirmMode ?? "card",
        honestDisclosure: a.honestDisclosure ?? "",
      })),
      data: {
        ledgerId,
        entryCount: entriesPage.data.length,
        taxDraftCount: draftsPage.data.length,
        evidenceCount: evidencePage.data.length,
      },
      ontologyApiName: KAIKEI_ONTOLOGY_ID,
    };
  }
}
