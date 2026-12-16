import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { KaikeiAccount } from './KaikeiAccount.js';
import type { KaikeiJournalEntry } from './KaikeiJournalEntry.js';
import type { KaikeiInvoice } from './KaikeiInvoice.js';
import type { KaikeiTaxFilingDraft } from './KaikeiTaxFilingDraft.js';
import type { RepositoryAnchor } from './RepositoryAnchor.js';
import type { SekaiShushuDomain } from './SekaiShushuDomain.js';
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
    | 'canonicalTargetId'
    | 'createdAt'
    | 'currency'
    | 'egressPermitted'
    | 'entityName'
    | 'executionMode'
    | 'fiscalYear'
    | 'governanceStatus'
    | 'lastSeq'
    | 'ledgerId'
    | 'ontologyVerificationState'
    | 'repositoryAnchorId'
    | 'status'
    | 'updatedAt'
    | 'validationDigest';

  export interface Links {
    readonly accounts: KaikeiAccount.ObjectSet;
    readonly canonicalDomain: $SingleLinkAccessor<SekaiShushuDomain>;
    readonly invoices: KaikeiInvoice.ObjectSet;
    readonly journalEntries: KaikeiJournalEntry.ObjectSet;
    readonly repositoryAnchor: $SingleLinkAccessor<RepositoryAnchor>;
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
     *   display name: 'CanonicalTargetId'
     */
    readonly canonicalTargetId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Currency'
     */
    readonly currency: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EntityName'
     */
    readonly entityName: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FiscalYear'
     */
    readonly fiscalYear: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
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
     *   display name: 'OntologyVerificationState'
     */
    readonly ontologyVerificationState: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RepositoryAnchorId'
     */
    readonly repositoryAnchorId: $PropType['string'] | undefined;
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
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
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
    description: 'Top-level accounting ledger container holding fiscal-year configuration, currency, accounting standard, and retention boundary policy for a single entity.';
    displayName: 'Kaikei Ledger';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {
      'gov.DomainGovernedArtifact': {};
    };
    inverseInterfaceMap: {
      'gov.DomainGovernedArtifact': {};
    };
    links: {
      accounts: $ObjectMetadata.Link<KaikeiAccount, true>;
      canonicalDomain: $ObjectMetadata.Link<SekaiShushuDomain, false>;
      invoices: $ObjectMetadata.Link<KaikeiInvoice, true>;
      journalEntries: $ObjectMetadata.Link<KaikeiJournalEntry, true>;
      repositoryAnchor: $ObjectMetadata.Link<RepositoryAnchor, false>;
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
       *   display name: 'CanonicalTargetId'
       */
      canonicalTargetId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Currency'
       */
      currency: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EntityName'
       */
      entityName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FiscalYear'
       */
      fiscalYear: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'OntologyVerificationState'
       */
      ontologyVerificationState: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RepositoryAnchorId'
       */
      repositoryAnchorId: $PropertyDef<'string', 'nullable', 'single'>;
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
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.KaikeiLedger';
    status: 'ACTIVE';
    titleProperty: 'ledgerId';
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
