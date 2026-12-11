import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { KaikeiAccount } from './KaikeiAccount.js';
import type { KaikeiJournalEntry } from './KaikeiJournalEntry.js';
import type { KaikeiEvidenceDocument } from './KaikeiEvidenceDocument.js';
import type { KaikeiStatementImport } from './KaikeiStatementImport.js';
import type { KaikeiInvoice } from './KaikeiInvoice.js';
import type { KaikeiTaxFilingDraft } from './KaikeiTaxFilingDraft.js';
import type { KaikeiApprovalCard } from './KaikeiApprovalCard.js';
import type { KaikeiAuditRecord } from './KaikeiAuditRecord.js';
import type { KaikeiStatutoryExport } from './KaikeiStatutoryExport.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace KaikeiLedger {
  export type PropertyKeys =
    | 'accountingStandard'
    | 'currency'
    | 'entityName'
    | 'fiscalYear'
    | 'lastSeq'
    | 'ledgerId'
    | 'retentionBoundaryPolicy'
    | 'status'
    | 'updatedAt';

  export interface Links {
    readonly accounts: KaikeiAccount.ObjectSet;
    readonly approvalCards: KaikeiApprovalCard.ObjectSet;
    readonly auditRecords: KaikeiAuditRecord.ObjectSet;
    readonly evidenceDocuments: KaikeiEvidenceDocument.ObjectSet;
    readonly invoices: KaikeiInvoice.ObjectSet;
    readonly journalEntries: KaikeiJournalEntry.ObjectSet;
    readonly statementImports: KaikeiStatementImport.ObjectSet;
    readonly statutoryExports: KaikeiStatutoryExport.ObjectSet;
    readonly taxFilingDrafts: KaikeiTaxFilingDraft.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AccountingStandard'
     */
    readonly accountingStandard: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Currency'
     */
    readonly currency: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EntityName'
     */
    readonly entityName: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FiscalYear'
     */
    readonly fiscalYear: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LastSeq'
     */
    readonly lastSeq: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LedgerId'
     */
    readonly ledgerId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'RetentionBoundaryPolicy'
     */
    readonly retentionBoundaryPolicy: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Status'
     */
    readonly status: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<KaikeiLedger, KaikeiLedger.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiLedger.Props = keyof KaikeiLedger.Props,
  > = $Osdk.Instance<KaikeiLedger, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiLedger.Props = keyof KaikeiLedger.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface KaikeiLedger extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'KaikeiLedger';
  primaryKeyApiName: 'ledgerId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: KaikeiLedger.ObjectSet;
    props: KaikeiLedger.Props;
    linksType: KaikeiLedger.Links;
    strictProps: KaikeiLedger.StrictProps;
    requiredProps: 'ledgerId';
    apiName: 'KaikeiLedger';
    description: undefined;
    displayName: 'Kaikei Ledger';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      accounts: $ObjectMetadata.Link<KaikeiAccount, true>;
      approvalCards: $ObjectMetadata.Link<KaikeiApprovalCard, true>;
      auditRecords: $ObjectMetadata.Link<KaikeiAuditRecord, true>;
      evidenceDocuments: $ObjectMetadata.Link<KaikeiEvidenceDocument, true>;
      invoices: $ObjectMetadata.Link<KaikeiInvoice, true>;
      journalEntries: $ObjectMetadata.Link<KaikeiJournalEntry, true>;
      statementImports: $ObjectMetadata.Link<KaikeiStatementImport, true>;
      statutoryExports: $ObjectMetadata.Link<KaikeiStatutoryExport, true>;
      taxFilingDrafts: $ObjectMetadata.Link<KaikeiTaxFilingDraft, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'ledgerId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AccountingStandard'
       */
      accountingStandard: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Currency'
       */
      currency: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EntityName'
       */
      entityName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FiscalYear'
       */
      fiscalYear: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LastSeq'
       */
      lastSeq: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LedgerId'
       */
      ledgerId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RetentionBoundaryPolicy'
       */
      retentionBoundaryPolicy: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Status'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.KaikeiLedger';
    status: 'ACTIVE';
    titleProperty: 'entityName';
    type: 'object';
    visibility: undefined;
  };
}

export const KaikeiLedger = {
  type: 'object',
  apiName: 'KaikeiLedger',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'ledgerId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.KaikeiLedger',
  },
} satisfies KaikeiLedger & { internalDoNotUseMetadata: { rid: string } } as KaikeiLedger;
