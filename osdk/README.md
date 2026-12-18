<!-- Auto-generated from osdk/ontology.mts + osdk/ontology.oac.kotoba. Do not hand-edit. -->
# cloud-itonami/app-itonami-kaikei — Palantir OSDK & Kotoba OaC

- **Ontology RID**: `ri.ontology.main.ontology.cloud-itonami-app-itonami-kaikei-v1`
- **Display Name**: Kaikei Accounting Ledger Ontology
- **Verification State**: `hypothesis`
- **Canonical Interface**: `gov.DomainGovernedArtifact` (zero local interface duplication)
- **Canonical Parent Target**: `oac.SekaiShushuDomain`
- **Cross-Ontology Links (2)**: `kaikeiAccountingLedgerToRepositoryAnchor` -> `gov.RepositoryAnchor`, `kaikeiAccountingLedgerToCanonicalParent` -> `oac.SekaiShushuDomain`
- **Indexed Markdown Artifacts**: 12 (`osdk/docs-manifest.oac.kotoba`)

## Local ObjectTypes (6)
- `KaikeiLedger` (PK: `ledgerId`) — Top-level accounting ledger container holding fiscal-year configuration, currency, accounting standard, and retention boundary policy for a single entity.
- `KaikeiAccount` (PK: `accountId`) — Chart-of-accounts line item with code, Japanese name, category, normal side, and tax classification.
- `KaikeiJournalEntry` (PK: `entryId`) — Double-entry journal record with date, description, debit/credit lines, and reversal status.
- `KaikeiInvoice` (PK: `invoiceId`) — Qualified invoice record with line items, tax classification, and reconciliation status against journal entries.
- `KaikeiTaxFilingDraft` (PK: `filingId`) — Draft tax filing document with consumption tax breakdown, filing period, and approval workflow state.
- `KaikeiApprovalCard` (PK: `approvalId`) — Approval workflow card tracking the lifecycle of a journal entry, tax filing, or statutory export requiring human sign-off.
