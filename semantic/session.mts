import ontologyIr from "./model/ontology.json" with { type: "json" };
import {
  KAIKEI_FORBIDDEN_OPS,
  KAIKEI_ONTOLOGY_API_NAME,
  KAIKEI_SCREEN_IDS,
  KAIKEI_SCREEN_LABELS,
  deriveOntologyOperations,
  type CompiledOntologyIr,
  type ConfirmMode,
  type ForbiddenOperationContract,
  type KaikeiActor,
  type KaikeiOperationName,
  type KaikeiScreenId,
  type OperationContract,
  type ParameterContract,
  type ScreenStatus,
} from "./model/domain-contracts.mts";
import {
  consumptionRateBps,
  isRegistrationNumber,
  journalAmountValid,
  normalSideOf,
  yyyymmdd,
  type AccountClass,
  type NormalSide,
} from "./model/kaikei-rules.mts";

export {
  KAIKEI_FORBIDDEN_OPS,
  KAIKEI_ONTOLOGY_API_NAME,
  KAIKEI_SCREEN_IDS,
  KAIKEI_SCREEN_LABELS,
  type ConfirmMode,
  type ForbiddenOperationContract,
  type KaikeiActor,
  type KaikeiOperationName,
  type KaikeiScreenId,
  type OperationContract,
  type ParameterContract,
  type ScreenStatus,
};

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

export const defaultScreen: KaikeiScreenId = "kaikei.ledger";

/**
 * All Kaikei ontology operation contracts derived programmatically from
 * model/ontology.json + model/domain-contracts.mts.
 */
export const operations: Record<string, OperationContract> = deriveOntologyOperations(
  ontologyIr as unknown as CompiledOntologyIr,
);

export type Operation = KaikeiOperationName | (string & {});

export const operationNames: readonly string[] = Object.keys(operations);

export const operationsByActionApiName: Record<string, OperationContract> = Object.fromEntries(
  Object.values(operations).map((contract) => [contract.actionApiName, contract]),
);

export const forbiddenOperations: readonly ForbiddenOperationContract[] = KAIKEI_FORBIDDEN_OPS;

export function operationsForScreen(screenId: KaikeiScreenId): OperationContract[] {
  return Object.values(operations).filter((contract) => contract.screenId === screenId);
}

export type Actor = KaikeiActor;
export type ActorInput = { kind?: unknown; id?: unknown };
export type ParamValue = string | number | boolean;
export type ValidatedParams = Record<string, ParamValue>;

export interface DispatchRequest {
  op: string;
  targetObjectApiName?: unknown;
  actor?: ActorInput;
  params: unknown;
  $validateOnly?: boolean;
}

export type ErrorCode =
  | "UNKNOWN_OPERATION"
  | "POSTED_ENTRY_DELETE_FORBIDDEN"
  | "INVALID_ACTOR_KIND"
  | "INVALID_ACTOR_ID"
  | "TARGET_OBJECT_MISMATCH"
  | "INVALID_PARAMETERS"
  | "OBJECT_EXISTS"
  | "OBJECT_NOT_FOUND"
  | "LEDGER_NOT_FOUND"
  | "ACCOUNT_NORMAL_SIDE_MISMATCH"
  | "SAME_DEBIT_CREDIT"
  | "INVALID_AMOUNT"
  | "FISCAL_YEAR_MISMATCH"
  | "TAX_RATE_UNKNOWN"
  | "ALREADY_REVERSED"
  | "INVALID_EVIDENCE_SHA256"
  | "INVALID_REGISTRATION_NUMBER"
  | "AUTO_SUBMIT_FORBIDDEN"
  | "MANUAL_CHECKLIST_INCOMPLETE"
  | "MAKER_APPROVER_SEPARATION"
  | "STATUTORY_MASKING_FORBIDDEN"
  | "APPROVAL_NOT_PENDING"
  | "UNKNOWN_CONFIRMATION"
  | "HUMAN_APPROVAL_REQUIRED"
  | "REAUTH_REQUIRED";

export interface ConfirmationCard {
  id: string;
  op: string;
  actionApiName: string;
  label: string;
  targetObjectApiName: string;
  targetObjectId: string;
  confirmMode: ConfirmMode;
  argsSha256: string;
  honestDisclosure: string;
  requestedBy: Actor;
  createdAt: string;
  summary: Record<string, unknown>;
}

export type ActionOutcome =
  | { status: "rejected"; code: ErrorCode }
  | { status: "approval-required"; card: ConfirmationCard }
  | { status: "validated" | "applied" | "cancelled" };

export interface AuditRecord {
  auditId: string;
  seq: number;
  timestamp: string;
  screenId: KaikeiScreenId;
  op: string;
  actionApiName: string | null;
  targetObjectApiName: string | null;
  submittedTargetObjectApiName: string | null;
  targetObjectId: string | null;
  argsSha256: string;
  actor: { kind: Actor["kind"] | null; id: string | null };
  confirmationId: string | null;
  approvedBy: string | null;
  approvalReceiptId: string | null;
  outcome: ActionOutcome["status"];
  code: ErrorCode | null;
  dryRunValidated: boolean;
  retainedOnReset: true;
  route: "local";
}

export interface LedgerRecord {
  ledgerId: string;
  fiscalYear: number;
  entityName: string;
  currency: string;
  accountingStandard: string;
  status: string;
  lastSeq: number;
  retentionBoundaryPolicy: string;
  updatedAt: string;
}

export interface AccountRecord {
  accountId: string;
  ledgerId: string;
  code: string;
  nameJa: string;
  category: AccountClass;
  normalSide: NormalSide;
  taxCategory: string;
  active: boolean;
}

export interface JournalEntryRecord {
  entryId: string;
  ledgerId: string;
  fiscalYear: number;
  entryDate: string;
  description: string;
  debitAccountId: string;
  creditAccountId: string;
  amountMinor: number;
  currency: string;
  taxRateBps: number;
  status: string;
  reversalOfEntryId: string;
  reversedByEntryId: string;
  evidenceIdsJson: string;
  createdByKind: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

export interface EvidenceRecord {
  evidenceId: string;
  ledgerId: string;
  fiscalYear: number;
  docKind: string;
  fileName: string;
  sha256: string;
  byteLength: number;
  storageState: string;
  issuerRegistrationNo: string;
  invoiceMatchStatus: string;
  retainedOnLedgerReset: boolean;
  recordedAt: string;
}

export interface StatementImportRecord {
  importId: string;
  ledgerId: string;
  sourceKind: string;
  sha256: string;
  rowCount: number;
  reconciledCount: number;
  status: string;
  importedAt: string;
}

export interface InvoiceRecord {
  invoiceId: string;
  ledgerId: string;
  direction: string;
  counterpartyName: string;
  registrationNumber: string;
  qualifiedInvoiceValid: boolean;
  subtotalMinor: number;
  taxMinor: number;
  totalMinor: number;
  dueDate: string;
  status: string;
  journalEntryId: string;
  updatedAt: string;
}

export interface TaxFilingDraftRecord {
  filingId: string;
  ledgerId: string;
  fiscalYear: number;
  taxType: string;
  grossIncomeMinor: number;
  deductionsMinor: number;
  estimatedTaxMinor: number;
  status: string;
  preparedByKind: string;
  preparedById: string;
  approvedByHumanId: string;
  manualChecklistCompleted: boolean;
  autoSubmitProhibited: boolean;
  updatedAt: string;
}

export interface ApprovalCardRecord {
  approvalId: string;
  ledgerId: string;
  op: string;
  targetObjectApiName: string;
  targetObjectId: string;
  argsSha256: string;
  confirmMode: string;
  requestedByKind: string;
  requestedById: string;
  decidedByHumanId: string;
  status: string;
  honestDisclosure: string;
  dryRunSummaryJson: string;
  createdAt: string;
  expiresAt: string;
}

export interface StatutoryExportRecord {
  exportId: string;
  ledgerId: string;
  fiscalYear: number;
  format: string;
  unmaskedStatutoryFields: boolean;
  entryCount: number;
  sha256: string;
  exportedByKind: string;
  exportedAt: string;
}

// Synchronous FIPS 180-4 SHA-256 (browser-safe, zero Node-only imports).
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function sha256Hex(text: string): string {
  const bytes = new TextEncoder().encode(text);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const buf = new Uint8Array(paddedLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;
  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) w[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i += 1) {
      const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
      const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i += 1) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7].map((n) => n.toString(16).padStart(8, "0")).join("");
}

function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`).join(",")}}`;
}

export function canonicalSha256(value: unknown): string {
  return sha256Hex(canonicalJson(value));
}

function auditActor(actor: ActorInput | undefined): { kind: Actor["kind"] | null; id: string | null } {
  const kind = actor?.kind === "human" || actor?.kind === "agent" ? actor.kind : null;
  const id = typeof actor?.id === "string" && actor.id.trim() ? actor.id.trim() : null;
  return { kind, id };
}

function findContract(op: string): OperationContract | undefined {
  return Object.hasOwn(operations, op) ? operations[op] : undefined;
}

function readParameters(contract: OperationContract, input: unknown): ValidatedParams | undefined {
  if (typeof input !== "object" || input === null || Array.isArray(input)) return undefined;
  const submitted = input as Record<string, unknown>;
  const knownNames = new Set(contract.parameters.map((p) => p.name));
  if (Object.keys(submitted).some((name) => !knownNames.has(name))) return undefined;

  const params: ValidatedParams = {};
  for (const field of contract.parameters) {
    const raw = Object.hasOwn(submitted, field.name) ? submitted[field.name] : undefined;
    if (raw === undefined || raw === null || (raw === "" && !field.required)) {
      if (field.required) return undefined;
      continue;
    }

    if (field.dataType === "boolean") {
      if (typeof raw !== "boolean") return undefined;
      params[field.name] = raw;
      continue;
    }

    if (field.dataType === "integer") {
      if (typeof raw !== "number" || !Number.isInteger(raw)) return undefined;
      params[field.name] = raw;
      continue;
    }

    if (typeof raw !== "string") return undefined;
    const trimmed = raw.trim();
    if (field.required && !trimmed) return undefined;
    if (field.maxLength !== null && trimmed.length > field.maxLength) return undefined;
    if (field.options.length > 0 && !field.options.some((opt) => opt.value === trimmed)) return undefined;
    if (trimmed || field.required) {
      params[field.name] = trimmed;
    }
  }
  return params;
}

function extractTargetObjectId(contract: OperationContract | undefined, params: unknown): string | null {
  if (!contract || typeof params !== "object" || params === null || Array.isArray(params)) return null;
  const record = params as Record<string, unknown>;
  const key = contract.ruleType === "modify" ? "objectToModifyParameter" : contract.primaryKeyProperty;
  const value = record[key];
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function asStr(params: ValidatedParams, key: string, fallback = ""): string {
  const value = params[key];
  return typeof value === "string" ? value : fallback;
}

function asInt(params: ValidatedParams, key: string, fallback: number): number {
  const value = params[key];
  return typeof value === "number" && Number.isInteger(value) ? value : fallback;
}

function asBool(params: ValidatedParams, key: string, fallback: boolean): boolean {
  const value = params[key];
  return typeof value === "boolean" ? value : fallback;
}

export function createKaikeiSession(now: () => string = () => new Date().toISOString()) {
  const ledgers = new Map<string, LedgerRecord>();
  const accounts = new Map<string, AccountRecord>();
  const journalEntries = new Map<string, JournalEntryRecord>();
  const evidenceDocuments = new Map<string, EvidenceRecord>();
  const statementImports = new Map<string, StatementImportRecord>();
  const invoices = new Map<string, InvoiceRecord>();
  const taxFilingDrafts = new Map<string, TaxFilingDraftRecord>();
  const approvalCards = new Map<string, ApprovalCardRecord>();
  const statutoryExports = new Map<string, StatutoryExportRecord>();
  const auditLog: AuditRecord[] = [];
  const pending = new Map<string, { request: DispatchRequest; params: ValidatedParams; card: ConfirmationCard }>();

  let nextAuditSeq = 1;
  let nextCardSeq = 1;

  function defaultLedgerId(params: ValidatedParams): string {
    const explicit = asStr(params, "ledgerId");
    if (explicit) return explicit;
    return ledgers.keys().next().value ?? "";
  }

  function applyLocal(
    contract: OperationContract,
    params: ValidatedParams,
    $validateOnly: boolean,
    actor: Actor,
    approval?: { id: string; humanId: string; reauthVerified?: boolean },
  ): ErrorCode | undefined {
    const timestamp = now();
    switch (contract.actionApiName) {
      case "create-kaikei-ledger": {
        const ledgerId = asStr(params, "ledgerId");
        if (!ledgerId) return "INVALID_PARAMETERS";
        if (ledgers.has(ledgerId)) return "OBJECT_EXISTS";
        const fiscalYear = asInt(params, "fiscalYear", 2025);
        const entityName = asStr(params, "entityName", ledgerId);
        if (!$validateOnly) {
          ledgers.set(ledgerId, {
            ledgerId,
            fiscalYear,
            entityName,
            currency: asStr(params, "currency", "JPY"),
            accountingStandard: asStr(params, "accountingStandard", "J-GAAP"),
            status: asStr(params, "status", "active"),
            lastSeq: asInt(params, "lastSeq", 0),
            retentionBoundaryPolicy: asStr(
              params,
              "retentionBoundaryPolicy",
              "AWAI-4151:retain-audit-tax-and-evidence-originals",
            ),
            updatedAt: asStr(params, "updatedAt", timestamp),
          });
        }
        return undefined;
      }

      case "update-kaikei-ledger": {
        const targetId = asStr(params, "objectToModifyParameter");
        const existing = ledgers.get(targetId);
        if (!existing) return "OBJECT_NOT_FOUND";
        if (approval && !approval.reauthVerified) return "REAUTH_REQUIRED";
        if (!$validateOnly) {
          ledgers.set(targetId, {
            ...existing,
            fiscalYear: asInt(params, "fiscalYear", existing.fiscalYear),
            entityName: asStr(params, "entityName", existing.entityName),
            currency: asStr(params, "currency", existing.currency),
            accountingStandard: asStr(params, "accountingStandard", existing.accountingStandard),
            status: asStr(params, "status", "reset-retained-history"),
            lastSeq: asInt(params, "lastSeq", existing.lastSeq),
            retentionBoundaryPolicy: asStr(params, "retentionBoundaryPolicy", existing.retentionBoundaryPolicy),
            updatedAt: asStr(params, "updatedAt", timestamp),
          });
        }
        return undefined;
      }

      case "create-kaikei-account": {
        const accountId = asStr(params, "accountId");
        if (!accountId) return "INVALID_PARAMETERS";
        if (accounts.has(accountId)) return "OBJECT_EXISTS";
        const ledgerId = defaultLedgerId(params);
        if (!ledgerId || !ledgers.has(ledgerId)) return "LEDGER_NOT_FOUND";
        const category = asStr(params, "category") as AccountClass;
        const normalSide = asStr(params, "normalSide") as NormalSide;
        if (normalSideOf(category) !== normalSide) return "ACCOUNT_NORMAL_SIDE_MISMATCH";
        if (!$validateOnly) {
          accounts.set(accountId, {
            accountId,
            ledgerId,
            code: asStr(params, "code", accountId),
            nameJa: asStr(params, "nameJa", accountId),
            category,
            normalSide,
            taxCategory: asStr(params, "taxCategory", "non-taxable"),
            active: asBool(params, "active", true),
          });
        }
        return undefined;
      }

      case "record-journal-entry": {
        const entryId = asStr(params, "entryId");
        if (!entryId) return "INVALID_PARAMETERS";
        if (journalEntries.has(entryId)) return "OBJECT_EXISTS";
        const ledgerId = defaultLedgerId(params);
        const ledger = ledgerId ? ledgers.get(ledgerId) : undefined;
        if (!ledger) return "LEDGER_NOT_FOUND";
        const fiscalYear = asInt(params, "fiscalYear", ledger.fiscalYear);
        if (fiscalYear !== ledger.fiscalYear) return "FISCAL_YEAR_MISMATCH";
        const debitAccountId = asStr(params, "debitAccountId");
        const creditAccountId = asStr(params, "creditAccountId");
        if (!debitAccountId || !creditAccountId) return "INVALID_PARAMETERS";
        if (debitAccountId === creditAccountId) return "SAME_DEBIT_CREDIT";
        const amountMinor = asInt(params, "amountMinor", -1);
        if (!journalAmountValid(amountMinor)) return "INVALID_AMOUNT";
        const entryDate = asStr(params, "entryDate", `${fiscalYear}-04-01`);
        let taxRateBps: number | null;
        if (typeof params.taxRateBps === "number") {
          taxRateBps = params.taxRateBps;
        } else {
          try {
            taxRateBps = consumptionRateBps(yyyymmdd(entryDate), "standard");
          } catch {
            return "INVALID_PARAMETERS";
          }
        }
        if (taxRateBps === null) return "TAX_RATE_UNKNOWN";
        if (!$validateOnly) {
          journalEntries.set(entryId, {
            entryId,
            ledgerId: ledger.ledgerId,
            fiscalYear,
            entryDate,
            description: asStr(params, "description", ""),
            debitAccountId,
            creditAccountId,
            amountMinor,
            currency: asStr(params, "currency", ledger.currency),
            taxRateBps,
            status: asStr(params, "status", "posted"),
            reversalOfEntryId: asStr(params, "reversalOfEntryId", ""),
            reversedByEntryId: asStr(params, "reversedByEntryId", ""),
            evidenceIdsJson: asStr(params, "evidenceIdsJson", "[]"),
            createdByKind: asStr(params, "createdByKind", actor.kind),
            createdById: asStr(params, "createdById", actor.id),
            createdAt: asStr(params, "createdAt", timestamp),
            updatedAt: asStr(params, "updatedAt", timestamp),
          });
        }
        return undefined;
      }

      case "mark-journal-entry-reversed": {
        const targetId = asStr(params, "objectToModifyParameter");
        const original = journalEntries.get(targetId);
        if (!original) return "OBJECT_NOT_FOUND";
        if (original.status === "reversed" || original.reversedByEntryId) return "ALREADY_REVERSED";
        const reversalEntryId = asStr(params, "reversedByEntryId", `${original.entryId}-rev`);
        if (journalEntries.has(reversalEntryId)) return "OBJECT_EXISTS";
        if (!$validateOnly) {
          const reason = asStr(params, "description", "反対仕訳");
          const revActorKind = approval ? "human" : actor.kind;
          const revActorId = approval ? approval.humanId : actor.id;
          journalEntries.set(reversalEntryId, {
            entryId: reversalEntryId,
            ledgerId: original.ledgerId,
            fiscalYear: original.fiscalYear,
            entryDate: original.entryDate,
            description: `[反対仕訳] ${original.description} (${reason})`,
            debitAccountId: original.creditAccountId,
            creditAccountId: original.debitAccountId,
            amountMinor: original.amountMinor,
            currency: original.currency,
            taxRateBps: original.taxRateBps,
            status: "reversal",
            reversalOfEntryId: original.entryId,
            reversedByEntryId: "",
            evidenceIdsJson: original.evidenceIdsJson,
            createdByKind: revActorKind,
            createdById: revActorId,
            createdAt: timestamp,
            updatedAt: timestamp,
          });
          journalEntries.set(targetId, {
            ...original,
            status: "reversed",
            reversedByEntryId: reversalEntryId,
            updatedAt: timestamp,
          });
        }
        return undefined;
      }

      case "register-evidence-document": {
        const evidenceId = asStr(params, "evidenceId");
        if (!evidenceId) return "INVALID_PARAMETERS";
        if (evidenceDocuments.has(evidenceId)) return "OBJECT_EXISTS";
        const ledgerId = defaultLedgerId(params);
        const ledger = ledgerId ? ledgers.get(ledgerId) : undefined;
        if (!ledger) return "LEDGER_NOT_FOUND";
        const sha256 = asStr(params, "sha256");
        if (!/^[0-9a-f]{64}$/i.test(sha256)) return "INVALID_EVIDENCE_SHA256";
        const regNo = asStr(params, "issuerRegistrationNo");
        if (regNo && !isRegistrationNumber(regNo)) return "INVALID_REGISTRATION_NUMBER";
        if (!$validateOnly) {
          evidenceDocuments.set(evidenceId, {
            evidenceId,
            ledgerId: ledger.ledgerId,
            fiscalYear: asInt(params, "fiscalYear", ledger.fiscalYear),
            docKind: asStr(params, "docKind", "receipt"),
            fileName: asStr(params, "fileName", `${evidenceId}.pdf`),
            sha256: sha256.toLowerCase(),
            byteLength: asInt(params, "byteLength", 0),
            storageState: asStr(params, "storageState", "present-local"),
            issuerRegistrationNo: regNo,
            invoiceMatchStatus: asStr(params, "invoiceMatchStatus", "not-applicable"),
            retainedOnLedgerReset: true,
            recordedAt: asStr(params, "recordedAt", timestamp),
          });
        }
        return undefined;
      }

      case "stage-statement-import": {
        const importId = asStr(params, "importId");
        if (!importId) return "INVALID_PARAMETERS";
        if (statementImports.has(importId)) return "OBJECT_EXISTS";
        const ledgerId = defaultLedgerId(params);
        const ledger = ledgerId ? ledgers.get(ledgerId) : undefined;
        if (!ledger) return "LEDGER_NOT_FOUND";
        if (!$validateOnly) {
          statementImports.set(importId, {
            importId,
            ledgerId: ledger.ledgerId,
            sourceKind: asStr(params, "sourceKind", "csv"),
            sha256: asStr(params, "sha256", canonicalSha256({ importId })),
            rowCount: asInt(params, "rowCount", 0),
            reconciledCount: asInt(params, "reconciledCount", 0),
            status: asStr(params, "status", "staged"),
            importedAt: asStr(params, "importedAt", timestamp),
          });
        }
        return undefined;
      }

      case "record-kaikei-invoice": {
        const invoiceId = asStr(params, "invoiceId");
        if (!invoiceId) return "INVALID_PARAMETERS";
        if (invoices.has(invoiceId)) return "OBJECT_EXISTS";
        const ledgerId = defaultLedgerId(params);
        const ledger = ledgerId ? ledgers.get(ledgerId) : undefined;
        if (!ledger) return "LEDGER_NOT_FOUND";
        const regNo = asStr(params, "registrationNumber");
        if (regNo && !isRegistrationNumber(regNo)) return "INVALID_REGISTRATION_NUMBER";
        if (!$validateOnly) {
          invoices.set(invoiceId, {
            invoiceId,
            ledgerId: ledger.ledgerId,
            direction: asStr(params, "direction", "sales"),
            counterpartyName: asStr(params, "counterpartyName", ""),
            registrationNumber: regNo,
            qualifiedInvoiceValid: regNo ? isRegistrationNumber(regNo) : asBool(params, "qualifiedInvoiceValid", false),
            subtotalMinor: asInt(params, "subtotalMinor", 0),
            taxMinor: asInt(params, "taxMinor", 0),
            totalMinor: asInt(params, "totalMinor", 0),
            dueDate: asStr(params, "dueDate", ""),
            status: asStr(params, "status", "draft"),
            journalEntryId: asStr(params, "journalEntryId", ""),
            updatedAt: asStr(params, "updatedAt", timestamp),
          });
        }
        return undefined;
      }

      case "create-tax-filing-draft": {
        const filingId = asStr(params, "filingId");
        if (!filingId) return "INVALID_PARAMETERS";
        if (taxFilingDrafts.has(filingId)) return "OBJECT_EXISTS";
        const ledgerId = defaultLedgerId(params);
        const ledger = ledgerId ? ledgers.get(ledgerId) : undefined;
        if (!ledger) return "LEDGER_NOT_FOUND";
        if (params.autoSubmitProhibited === false) return "AUTO_SUBMIT_FORBIDDEN";
        if (!$validateOnly) {
          taxFilingDrafts.set(filingId, {
            filingId,
            ledgerId: ledger.ledgerId,
            fiscalYear: asInt(params, "fiscalYear", ledger.fiscalYear),
            taxType: asStr(params, "taxType", "blue-return"),
            grossIncomeMinor: asInt(params, "grossIncomeMinor", 0),
            deductionsMinor: asInt(params, "deductionsMinor", 0),
            estimatedTaxMinor: asInt(params, "estimatedTaxMinor", 0),
            status: "draft",
            preparedByKind: asStr(params, "preparedByKind", actor.kind),
            preparedById: asStr(params, "preparedById", actor.id),
            approvedByHumanId: "",
            manualChecklistCompleted: false,
            autoSubmitProhibited: true,
            updatedAt: asStr(params, "updatedAt", timestamp),
          });
        }
        return undefined;
      }

      case "update-tax-filing-draft": {
        const filingId = asStr(params, "objectToModifyParameter");
        const draft = taxFilingDrafts.get(filingId);
        if (!draft) return "OBJECT_NOT_FOUND";
        if (params.autoSubmitProhibited === false) return "AUTO_SUBMIT_FORBIDDEN";
        if (params.manualChecklistCompleted !== true) return "MANUAL_CHECKLIST_INCOMPLETE";
        if (approval && draft.preparedByKind === "human" && draft.preparedById === approval.humanId) {
          return "MAKER_APPROVER_SEPARATION";
        }
        if (!$validateOnly) {
          taxFilingDrafts.set(filingId, {
            ...draft,
            status: "approved-for-manual-submit",
            approvedByHumanId: approval?.humanId ?? asStr(params, "approvedByHumanId", actor.id),
            manualChecklistCompleted: true,
            autoSubmitProhibited: true,
            updatedAt: timestamp,
          });
        }
        return undefined;
      }

      case "request-kaikei-approval": {
        const approvalId = asStr(params, "approvalId");
        if (!approvalId) return "INVALID_PARAMETERS";
        if (approvalCards.has(approvalId)) return "OBJECT_EXISTS";
        if (!$validateOnly) {
          approvalCards.set(approvalId, {
            approvalId,
            ledgerId: defaultLedgerId(params),
            op: asStr(params, "op", "kaikei.journal.reverse"),
            targetObjectApiName: asStr(params, "targetObjectApiName", "KaikeiJournalEntry"),
            targetObjectId: asStr(params, "targetObjectId", ""),
            argsSha256: asStr(params, "argsSha256", canonicalSha256(params)),
            confirmMode: asStr(params, "confirmMode", "card"),
            requestedByKind: asStr(params, "requestedByKind", actor.kind),
            requestedById: asStr(params, "requestedById", actor.id),
            decidedByHumanId: "",
            status: "pending",
            honestDisclosure: asStr(params, "honestDisclosure", ""),
            dryRunSummaryJson: asStr(params, "dryRunSummaryJson", "{}"),
            createdAt: asStr(params, "createdAt", timestamp),
            expiresAt: asStr(params, "expiresAt", timestamp),
          });
        }
        return undefined;
      }

      case "decide-kaikei-approval": {
        const approvalId = asStr(params, "objectToModifyParameter");
        const existing = approvalCards.get(approvalId);
        if (!existing) return "OBJECT_NOT_FOUND";
        if (existing.status !== "pending") return "APPROVAL_NOT_PENDING";
        if (!$validateOnly) {
          approvalCards.set(approvalId, {
            ...existing,
            status: asStr(params, "status", "granted-consumed"),
            decidedByHumanId: approval?.humanId ?? asStr(params, "decidedByHumanId", actor.id),
          });
        }
        return undefined;
      }

      case "record-kaikei-audit": {
        const auditId = asStr(params, "auditId");
        if (!auditId) return "INVALID_PARAMETERS";
        if (auditLog.some((entry) => entry.auditId === auditId)) return "OBJECT_EXISTS";
        return undefined;
      }

      case "record-statutory-export": {
        const exportId = asStr(params, "exportId");
        if (!exportId) return "INVALID_PARAMETERS";
        if (statutoryExports.has(exportId)) return "OBJECT_EXISTS";
        const ledgerId = defaultLedgerId(params);
        const ledger = ledgerId ? ledgers.get(ledgerId) : undefined;
        if (!ledger) return "LEDGER_NOT_FOUND";
        if (params.unmaskedStatutoryFields === false) return "STATUTORY_MASKING_FORBIDDEN";
        const fiscalYear = asInt(params, "fiscalYear", ledger.fiscalYear);
        const entries = [...journalEntries.values()].filter(
          (entry) => entry.ledgerId === ledger.ledgerId && entry.fiscalYear === fiscalYear,
        );
        if (!$validateOnly) {
          const digest = canonicalSha256(
            entries.map((entry) => ({
              entryId: entry.entryId,
              entryDate: entry.entryDate,
              description: entry.description,
              amountMinor: entry.amountMinor,
              status: entry.status,
            })),
          );
          statutoryExports.set(exportId, {
            exportId,
            ledgerId: ledger.ledgerId,
            fiscalYear,
            format: asStr(params, "format", "e-tax-csv"),
            unmaskedStatutoryFields: true,
            entryCount: entries.length,
            sha256: digest,
            exportedByKind: actor.kind,
            exportedAt: asStr(params, "exportedAt", timestamp),
          });
        }
        return undefined;
      }

      default:
        return "UNKNOWN_OPERATION";
    }
  }

  function recordAudit(
    request: DispatchRequest,
    result: ActionOutcome,
    dryRunValidated = false,
    approval?: { id: string; humanId: string },
    confirmationId?: string,
  ): ActionOutcome {
    const contract = findContract(request.op);
    const forbidden = forbiddenOperations.find((entry) => entry.op === request.op);
    const seq = nextAuditSeq++;
    const auditId =
      request.op === "kaikei.audit.record" &&
      typeof request.params === "object" &&
      request.params !== null &&
      "auditId" in request.params &&
      typeof (request.params as Record<string, unknown>).auditId === "string"
        ? String((request.params as Record<string, unknown>).auditId).trim()
        : `aud-${seq}`;
    auditLog.push({
      auditId,
      seq,
      timestamp: now(),
      screenId: contract?.screenId ?? forbidden?.screenId ?? defaultScreen,
      op: request.op,
      actionApiName: contract?.actionApiName ?? (forbidden ? "forbid-posted-entry-delete" : null),
      targetObjectApiName: contract?.targetObjectApiName ?? forbidden?.targetObjectApiName ?? null,
      submittedTargetObjectApiName:
        typeof request.targetObjectApiName === "string" ? request.targetObjectApiName : null,
      targetObjectId: extractTargetObjectId(contract, request.params),
      argsSha256: canonicalSha256(request.params ?? null),
      actor: auditActor(request.actor),
      confirmationId: confirmationId ?? approval?.id ?? null,
      approvedBy: approval?.humanId ?? null,
      approvalReceiptId: approval?.id ?? null,
      outcome: result.status,
      code: result.status === "rejected" ? result.code : null,
      dryRunValidated,
      retainedOnReset: true,
      route: "local",
    });
    return result;
  }

  function execute(
    request: DispatchRequest,
    approval?: { id: string; humanId: string; reauthVerified?: boolean },
  ): ActionOutcome {
    const reject = (code: ErrorCode, validated = false) =>
      recordAudit(request, { status: "rejected", code }, validated, approval);

    if (forbiddenOperations.some((entry) => entry.op === request.op)) {
      return reject("POSTED_ENTRY_DELETE_FORBIDDEN");
    }

    const contract = findContract(request.op);
    if (!contract) return reject("UNKNOWN_OPERATION");

    const actor = auditActor(request.actor);
    if (!actor.kind) return reject("INVALID_ACTOR_KIND");
    if (!actor.id) return reject("INVALID_ACTOR_ID");
    const validActor: Actor = { kind: actor.kind, id: actor.id };

    if (request.targetObjectApiName !== contract.targetObjectApiName) {
      return reject("TARGET_OBJECT_MISMATCH");
    }
    if (request.$validateOnly !== undefined && typeof request.$validateOnly !== "boolean") {
      return reject("INVALID_PARAMETERS");
    }

    const params = readParameters(contract, request.params);
    if (!params) return reject("INVALID_PARAMETERS");

    const validationCode = applyLocal(contract, params, true, validActor, approval);
    if (validationCode) return reject(validationCode, false);
    if (request.$validateOnly === true) {
      return recordAudit(request, { status: "validated" }, true);
    }

    if (contract.confirmMode !== "none" && !approval) {
      const targetObjectId = extractTargetObjectId(contract, params) ?? "";
      const cardId = `apr-${nextCardSeq++}`;
      const createdAt = now();
      const argsSha256 = canonicalSha256({ op: contract.op, targetObjectId, params });
      const card: ConfirmationCard = {
        id: cardId,
        op: contract.op,
        actionApiName: contract.actionApiName,
        label: contract.label,
        targetObjectApiName: contract.targetObjectApiName,
        targetObjectId,
        confirmMode: contract.confirmMode,
        argsSha256,
        honestDisclosure: contract.disclosure,
        requestedBy: validActor,
        createdAt,
        summary: {
          op: contract.op,
          actionApiName: contract.actionApiName,
          targetObjectApiName: contract.targetObjectApiName,
          targetObjectId,
          confirmMode: contract.confirmMode,
        },
      };
      pending.set(card.id, {
        request: { ...request, actor: validActor, params: { ...params } },
        params: { ...params },
        card,
      });
      approvalCards.set(card.id, {
        approvalId: card.id,
        ledgerId: defaultLedgerId(params),
        op: contract.op,
        targetObjectApiName: contract.targetObjectApiName,
        targetObjectId,
        argsSha256,
        confirmMode: contract.confirmMode,
        requestedByKind: validActor.kind,
        requestedById: validActor.id,
        decidedByHumanId: "",
        status: "pending",
        honestDisclosure: card.honestDisclosure,
        dryRunSummaryJson: JSON.stringify(card.summary),
        createdAt,
        expiresAt: createdAt,
      });
      return recordAudit(request, { status: "approval-required", card: { ...card, summary: { ...card.summary } } }, true, undefined, card.id);
    }

    const applyCode = applyLocal(contract, params, false, validActor, approval);
    return applyCode
      ? reject(applyCode, true)
      : recordAudit(request, { status: "applied" }, true, approval);
  }

  function resolveConfirmation(
    id: string,
    decision: "approve" | "cancel",
    approver: ActorInput,
    options?: { reauthVerified?: boolean },
  ): ActionOutcome {
    const item = pending.get(id);
    const contract = item ? findContract(item.request.op) : undefined;
    const baseRequest: DispatchRequest = item?.request ?? {
      op: "kaikei.approval.decide",
      targetObjectApiName: "KaikeiApprovalCard",
      actor: approver,
      params: { objectToModifyParameter: id },
    };
    const reject = (code: ErrorCode) =>
      recordAudit({ ...baseRequest, actor: approver }, { status: "rejected", code }, false, undefined, id);

    const actor = auditActor(approver);
    if (!actor.kind) return reject("INVALID_ACTOR_KIND");
    if (!actor.id) return reject("INVALID_ACTOR_ID");
    if (actor.kind !== "human") return reject("HUMAN_APPROVAL_REQUIRED");
    if (decision !== "approve" && decision !== "cancel") return reject("INVALID_PARAMETERS");
    if (!item || !contract) return reject("UNKNOWN_CONFIRMATION");

    if (decision === "approve" && item.card.confirmMode === "card+reauth" && options?.reauthVerified !== true) {
      return reject("REAUTH_REQUIRED");
    }

    pending.delete(id);
    const existingCard = approvalCards.get(id);
    if (existingCard) {
      approvalCards.set(id, {
        ...existingCard,
        status: decision === "approve" ? "granted-consumed" : "cancelled",
        decidedByHumanId: actor.id,
      });
    }

    if (decision === "cancel") {
      return recordAudit({ ...item.request, actor: { kind: actor.kind, id: actor.id } }, { status: "cancelled" }, false, undefined, id);
    }

    return execute(item.request, { id, humanId: actor.id, reauthVerified: options?.reauthVerified });
  }

  function computeDisabledOps(): Array<{ op: string; disabledReason: string }> {
    const disabled: Array<{ op: string; disabledReason: string }> = forbiddenOperations.map(
      ({ op, disabledReason }) => ({ op, disabledReason }),
    );
    const hasLedger = ledgers.size > 0;
    const hasPostedEntry = [...journalEntries.values()].some(
      (entry) => entry.status === "posted" && !entry.reversedByEntryId,
    );
    const hasDraftTax = [...taxFilingDrafts.values()].some((draft) => draft.status === "draft");
    const hasPendingApproval = [...approvalCards.values()].some((card) => card.status === "pending");

    const ledgerRequiredOps = [
      "kaikei.ledger.reset",
      "kaikei.account.create",
      "kaikei.journal.post",
      "kaikei.evidence.register",
      "kaikei.statement.import",
      "kaikei.invoice.record",
      "kaikei.tax.draft.create",
      "kaikei.export.statutory",
    ];
    if (!hasLedger) {
      for (const op of ledgerRequiredOps) {
        disabled.push({ op, disabledReason: "有効な帳簿（KaikeiLedger）を先に作成してください。" });
      }
    }
    if (!hasPostedEntry) {
      disabled.push({
        op: "kaikei.journal.reverse",
        disabledReason: "反対仕訳の対象となる確定仕訳（KaikeiJournalEntry）が必要です。",
      });
    }
    if (!hasDraftTax) {
      disabled.push({
        op: "kaikei.tax.approve-manual-submit",
        disabledReason: "承認対象の確定申告下書き（KaikeiTaxFilingDraft）が必要です。",
      });
    }
    if (!hasPendingApproval) {
      disabled.push({
        op: "kaikei.approval.decide",
        disabledReason: "未処理の承認カード（KaikeiApprovalCard）が必要です。",
      });
    }
    return disabled;
  }

  function screen(screenId: KaikeiScreenId = defaultScreen) {
    const disabledOps = computeDisabledOps();
    const disabledSet = new Set(disabledOps.map((entry) => entry.op));
    const hasAnyData =
      ledgers.size > 0 ||
      accounts.size > 0 ||
      journalEntries.size > 0 ||
      evidenceDocuments.size > 0 ||
      taxFilingDrafts.size > 0;
    const screenContracts = operationsForScreen(screenId);
    const primaryObjectApiName = screenContracts[0]?.targetObjectApiName ?? "KaikeiLedger";
    const pendingList = [...pending.values()].map(({ card }) => ({ ...card, summary: { ...card.summary } }));

    return {
      "screen/id": screenId,
      "screen/status": (hasAnyData ? "ready" : "empty") as ScreenStatus,
      ops: operationNames.filter((op) => !disabledSet.has(op)),
      screenOps: screenContracts.map((contract) => contract.op),
      disabledOps,
      pending: pendingList,
      pendingApprovals: pendingList.map((card) => ({
        approvalId: card.id,
        op: card.op,
        confirmMode: card.confirmMode,
        honestDisclosure: card.honestDisclosure,
      })),
      data: {
        ledgers: [...ledgers.values()].map((item) => ({ ...item })),
        accounts: [...accounts.values()].map((item) => ({ ...item })),
        journalEntries: [...journalEntries.values()].map((item) => ({ ...item })),
        evidenceDocuments: [...evidenceDocuments.values()].map((item) => ({ ...item })),
        statementImports: [...statementImports.values()].map((item) => ({ ...item })),
        invoices: [...invoices.values()].map((item) => ({ ...item })),
        taxFilingDrafts: [...taxFilingDrafts.values()].map((item) => ({ ...item })),
        approvalCards: [...approvalCards.values()].map((item) => ({ ...item })),
        statutoryExports: [...statutoryExports.values()].map((item) => ({ ...item })),
        auditCount: auditLog.length,
      },
      auditMeta: {
        route: "local" as const,
        ontologyApiName: KAIKEI_ONTOLOGY_API_NAME,
        primaryObjectApiName,
      },
    };
  }

  return {
    dispatch: (request: DispatchRequest) => execute(request),
    resolveConfirmation,
    screen,
    audit: () => auditLog.map((entry) => ({ ...entry, actor: { ...entry.actor } })),
  };
}

export type KaikeiProjectionScreenState = ReturnType<ReturnType<typeof createKaikeiSession>["screen"]>;
