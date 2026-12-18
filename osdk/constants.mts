export const REPO_FULL_NAME = "cloud-itonami/app-itonami-kaikei" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-app-itonami-kaikei-v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.kaikeiaccountingledger" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiAppItonamiKaikei" as const;
export const ONTOLOGY_DISPLAY_NAME = "Kaikei Accounting Ledger Ontology" as const;
export const ONTOLOGY_SUMMARY = "Browser-local accounting ledger ontology covering journal entries, accounts, invoices, tax filings, approvals, and statutory exports compatible with MoneyForward, freee, Yayoi, QuickBooks Online, and" as const;
export const INTERFACE_API_NAME = "gov.DomainGovernedArtifact" as const;
export const CROSS_ONTOLOGY_MODE = true as const;
export const ONTOLOGY_VERIFICATION_STATE = "hypothesis" as const;
export const CANONICAL_PARENT_OBJECT = "oac.SekaiShushuDomain" as const;
export const CANONICAL_PARENT_INTERFACE = "gov.DomainGovernedArtifact" as const;
export const IMPORTED_ONTOLOGY_REFS = ["west-manifest.governance-core (gov.DomainGovernedArtifact, gov.RepositoryAnchor)","itonami.oac.keisan.shushu (oac.SekaiShushuDomain)"] as const;
export const CROSS_ONTOLOGY_LINKS = [
  {
    "apiName": "kaikeiAccountingLedgerToRepositoryAnchor",
    "fromObject": "KaikeiLedger",
    "targetObject": "gov.RepositoryAnchor",
    "targetOntology": "west-manifest.governance-core",
    "foreignKey": "repositoryAnchorId"
  },
  {
    "apiName": "kaikeiAccountingLedgerToCanonicalParent",
    "fromObject": "KaikeiLedger",
    "targetObject": "oac.SekaiShushuDomain",
    "targetOntology": "itonami.oac.keisan.shushu",
    "foreignKey": "canonicalTargetId"
  }
] as const;
export const MD_DOCS_INDEXED = 12 as const;
export const SDK_PACKAGE_NAME = "@itonami/kaikei-accounting-ledger-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS = {
  "KaikeiLedger": "ledgerId",
  "KaikeiAccount": "accountId",
  "KaikeiJournalEntry": "entryId",
  "KaikeiInvoice": "invoiceId",
  "KaikeiTaxFilingDraft": "filingId",
  "KaikeiApprovalCard": "approvalId"
} as const;
export const ACTION_BINDINGS = {
  "create-kaikei-ledger": {
    "objectType": "KaikeiLedger",
    "primaryKey": "ledgerId"
  },
  "record-journal-entry": {
    "objectType": "KaikeiJournalEntry",
    "primaryKey": "entryId"
  },
  "mark-journal-entry-reversed": {
    "objectType": "KaikeiJournalEntry",
    "primaryKey": "entryId"
  },
  "request-kaikei-approval": {
    "objectType": "KaikeiApprovalCard",
    "primaryKey": "approvalId"
  },
  "decide-kaikei-approval": {
    "objectType": "KaikeiApprovalCard",
    "primaryKey": "approvalId"
  },
  "update-tax-filing-draft": {
    "objectType": "KaikeiTaxFilingDraft",
    "primaryKey": "filingId"
  }
} as const;
export type ActionApiName = keyof typeof ACTION_BINDINGS;
