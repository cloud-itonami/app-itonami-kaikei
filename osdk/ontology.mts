import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({
  apiName: "validationDigest",
  packageName: "gov",
  typeHint: "string",
});
export const sptExecutionMode = importSharedPropertyType({
  apiName: "executionMode",
  packageName: "gov",
  typeHint: "string",
});
export const sptEgressPermitted = importSharedPropertyType({
  apiName: "egressPermitted",
  packageName: "gov",
  typeHint: "boolean",
});
export const sptGovernanceStatus = importSharedPropertyType({
  apiName: "governanceStatus",
  packageName: "gov",
  typeHint: "string",
});

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: {
    displayName: "DomainGovernedArtifact",
    description: "Canonical governed artifact interface imported from west-manifest governance-core.",
  },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objKaikeiLedger = defineObject({
  apiName: "KaikeiLedger",
  displayName: "Kaikei Ledger",
  pluralDisplayName: "Kaikei Ledgers",
  description: "Top-level accounting ledger container holding fiscal-year configuration, currency, accounting standard, and retention boundary policy for a single entity.",
  primaryKeyPropertyApiName: "ledgerId",
  titlePropertyApiName: "ledgerId",
  implementsInterfaces: interfaceMapping,
  properties: {
    ledgerId: str(),
    entityName: str(),
    fiscalYear: int(),
    currency: str(),
    accountingStandard: str(),
    status: str(),
    lastSeq: int(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objKaikeiAccount = defineObject({
  apiName: "KaikeiAccount",
  displayName: "Kaikei Account",
  pluralDisplayName: "Kaikei Accounts",
  description: "Chart-of-accounts line item with code, Japanese name, category, normal side, and tax classification.",
  primaryKeyPropertyApiName: "accountId",
  titlePropertyApiName: "accountId",
  implementsInterfaces: interfaceMapping,
  properties: {
    accountId: str(),
    ledgerId: str(),
    code: str(),
    nameJa: str(),
    category: str(),
    normalSide: str(),
    taxCategory: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objKaikeiJournalEntry = defineObject({
  apiName: "KaikeiJournalEntry",
  displayName: "Kaikei Journal Entry",
  pluralDisplayName: "Kaikei Journal Entrys",
  description: "Double-entry journal record with date, description, debit/credit lines, and reversal status.",
  primaryKeyPropertyApiName: "entryId",
  titlePropertyApiName: "entryId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entryId: str(),
    ledgerId: str(),
    fiscalYear: int(),
    entryDate: str(),
    description: str(),
    totalDebit: dbl(),
    totalCredit: dbl(),
    approvalId: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objKaikeiInvoice = defineObject({
  apiName: "KaikeiInvoice",
  displayName: "Kaikei Invoice",
  pluralDisplayName: "Kaikei Invoices",
  description: "Qualified invoice record with line items, tax classification, and reconciliation status against journal entries.",
  primaryKeyPropertyApiName: "invoiceId",
  titlePropertyApiName: "invoiceId",
  implementsInterfaces: interfaceMapping,
  properties: {
    invoiceId: str(),
    ledgerId: str(),
    invoiceNumber: str(),
    invoiceDate: str(),
    dueDate: str(),
    totalAmount: dbl(),
    taxAmount: dbl(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objKaikeiTaxFilingDraft = defineObject({
  apiName: "KaikeiTaxFilingDraft",
  displayName: "Kaikei Tax Filing Draft",
  pluralDisplayName: "Kaikei Tax Filing Drafts",
  description: "Draft tax filing document with consumption tax breakdown, filing period, and approval workflow state.",
  primaryKeyPropertyApiName: "filingId",
  titlePropertyApiName: "filingId",
  implementsInterfaces: interfaceMapping,
  properties: {
    filingId: str(),
    ledgerId: str(),
    filingPeriodStart: str(),
    filingPeriodEnd: str(),
    outputTax: dbl(),
    inputTax: dbl(),
    netTax: dbl(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objKaikeiApprovalCard = defineObject({
  apiName: "KaikeiApprovalCard",
  displayName: "Kaikei Approval Card",
  pluralDisplayName: "Kaikei Approval Cards",
  description: "Approval workflow card tracking the lifecycle of a journal entry, tax filing, or statutory export requiring human sign-off.",
  primaryKeyPropertyApiName: "approvalId",
  titlePropertyApiName: "approvalId",
  implementsInterfaces: interfaceMapping,
  properties: {
    approvalId: str(),
    targetType: str(),
    targetId: str(),
    ledgerId: str(),
    requestedBy: str(),
    decidedBy: str(),
    decision: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkLedgerHasAccount = defineLink({
  apiName: "ledgerHasAccount",
  one: {
    object: objKaikeiLedger,
    metadata: {
      apiName: "accounts",
      displayName: "accounts",
      pluralDisplayName: "accounts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objKaikeiAccount,
    metadata: {
      apiName: "ledger",
      displayName: "ledger",
      pluralDisplayName: "ledger",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "ledgerId",
});

export const linkLedgerHasJournalEntry = defineLink({
  apiName: "ledgerHasJournalEntry",
  one: {
    object: objKaikeiLedger,
    metadata: {
      apiName: "journalEntries",
      displayName: "journalEntries",
      pluralDisplayName: "journalEntries",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objKaikeiJournalEntry,
    metadata: {
      apiName: "ledger",
      displayName: "ledger",
      pluralDisplayName: "ledger",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "ledgerId",
});

export const linkLedgerHasInvoice = defineLink({
  apiName: "ledgerHasInvoice",
  one: {
    object: objKaikeiLedger,
    metadata: {
      apiName: "invoices",
      displayName: "invoices",
      pluralDisplayName: "invoices",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objKaikeiInvoice,
    metadata: {
      apiName: "ledger",
      displayName: "ledger",
      pluralDisplayName: "ledger",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "ledgerId",
});

export const linkLedgerHasTaxFilingDraft = defineLink({
  apiName: "ledgerHasTaxFilingDraft",
  one: {
    object: objKaikeiLedger,
    metadata: {
      apiName: "taxFilingDrafts",
      displayName: "taxFilingDrafts",
      pluralDisplayName: "taxFilingDrafts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objKaikeiTaxFilingDraft,
    metadata: {
      apiName: "ledger",
      displayName: "ledger",
      pluralDisplayName: "ledger",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "ledgerId",
});

export const linkApprovalCardTargetsObject = defineLink({
  apiName: "approvalCardTargetsObject",
  one: {
    object: objKaikeiApprovalCard,
    metadata: {
      apiName: "approvalCards",
      displayName: "approvalCards",
      pluralDisplayName: "approvalCards",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objKaikeiJournalEntry,
    metadata: {
      apiName: "journalEntry",
      displayName: "journalEntry",
      pluralDisplayName: "journalEntry",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "approvalId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "kaikeiAccountingLedgerToRepositoryAnchor",
  one: {
    object: extRepositoryAnchor as unknown as ObjectType,
    metadata: {
      apiName: "kaikeiAccountingLedgerGovernedRecords",
      displayName: "kaikeiAccountingLedgerGovernedRecords",
      pluralDisplayName: "kaikeiAccountingLedgerGovernedRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objKaikeiLedger,
    metadata: {
      apiName: "repositoryAnchor",
      displayName: "repositoryAnchor",
      pluralDisplayName: "repositoryAnchor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "kaikeiAccountingLedgerToCanonicalParent",
  one: {
    object: extCanonicalParent as unknown as ObjectType,
    metadata: {
      apiName: "kaikeiAccountingLedgerDomainItems",
      displayName: "kaikeiAccountingLedgerDomainItems",
      pluralDisplayName: "kaikeiAccountingLedgerDomainItems",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objKaikeiLedger,
    metadata: {
      apiName: "canonicalDomain",
      displayName: "canonicalDomain",
      pluralDisplayName: "canonicalDomain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionCreateKaikeiLedger = defineCreateObjectAction({
  objectType: objKaikeiLedger,
  apiName: "create-kaikei-ledger",
  displayName: "Create Kaikei Ledger",
  description: "Initialize a new accounting ledger with fiscal year, currency, accounting standard, and retention boundary policy.",
  status: "active",
  parameterConfiguration: {
    ledgerId: reqStr(),
    entityName: reqStr(),
    fiscalYear: reqInt(),
    currency: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRecordJournalEntry = defineCreateObjectAction({
  objectType: objKaikeiJournalEntry,
  apiName: "record-journal-entry",
  displayName: "Record Journal Entry",
  description: "Record a new double-entry journal entry with debit and credit lines, validating that debits equal credits.",
  status: "active",
  parameterConfiguration: {
    entryId: reqStr(),
    ledgerId: reqStr(),
    fiscalYear: reqInt(),
    entryDate: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionMarkJournalEntryReversed = defineCreateObjectAction({
  objectType: objKaikeiJournalEntry,
  apiName: "mark-journal-entry-reversed",
  displayName: "Mark Journal Entry Reversed",
  description: "Mark an existing journal entry as reversed, creating a compensating entry if needed.",
  status: "active",
  parameterConfiguration: {
    entryId: reqStr(),
    ledgerId: reqStr(),
    fiscalYear: reqInt(),
    entryDate: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRequestKaikeiApproval = defineCreateObjectAction({
  objectType: objKaikeiApprovalCard,
  apiName: "request-kaikei-approval",
  displayName: "Request Kaikei Approval",
  description: "Submit an object (journal entry, tax filing draft, or statutory export) for human approval review.",
  status: "active",
  parameterConfiguration: {
    approvalId: reqStr(),
    targetType: reqStr(),
    targetId: reqStr(),
    ledgerId: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionDecideKaikeiApproval = defineCreateObjectAction({
  objectType: objKaikeiApprovalCard,
  apiName: "decide-kaikei-approval",
  displayName: "Decide Kaikei Approval",
  description: "Approve or reject a pending approval card, recording the decision and timestamp.",
  status: "active",
  parameterConfiguration: {
    approvalId: reqStr(),
    targetType: reqStr(),
    targetId: reqStr(),
    ledgerId: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionUpdateTaxFilingDraft = defineCreateObjectAction({
  objectType: objKaikeiTaxFilingDraft,
  apiName: "update-tax-filing-draft",
  displayName: "Update Tax Filing Draft",
  description: "Update the consumption tax breakdown and net tax amount on a tax filing draft before approval.",
  status: "active",
  parameterConfiguration: {
    filingId: reqStr(),
    ledgerId: reqStr(),
    filingPeriodStart: reqStr(),
    filingPeriodEnd: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
