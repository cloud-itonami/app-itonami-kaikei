import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { KaikeiLedger } from './KaikeiLedger.js';
import type { KaikeiInvoice } from './KaikeiInvoice.js';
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

export namespace KaikeiJournalEntry {
  export type PropertyKeys =
    | 'amountMinor'
    | 'createdAt'
    | 'createdById'
    | 'createdByKind'
    | 'creditAccountId'
    | 'currency'
    | 'debitAccountId'
    | 'description'
    | 'entryDate'
    | 'entryId'
    | 'evidenceIdsJson'
    | 'fiscalYear'
    | 'ledgerId'
    | 'reversalOfEntryId'
    | 'reversedByEntryId'
    | 'status'
    | 'taxRateBps'
    | 'updatedAt';

  export interface Links {
    readonly ledger: $SingleLinkAccessor<KaikeiLedger>;
    readonly linkedInvoices: KaikeiInvoice.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AmountMinor'
     */
    readonly amountMinor: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedById'
     */
    readonly createdById: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedByKind'
     */
    readonly createdByKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreditAccountId'
     */
    readonly creditAccountId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Currency'
     */
    readonly currency: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DebitAccountId'
     */
    readonly debitAccountId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Description'
     */
    readonly description: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EntryDate'
     */
    readonly entryDate: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EntryId'
     */
    readonly entryId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'EvidenceIdsJson'
     */
    readonly evidenceIdsJson: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FiscalYear'
     */
    readonly fiscalYear: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LedgerId'
     */
    readonly ledgerId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReversalOfEntryId'
     */
    readonly reversalOfEntryId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReversedByEntryId'
     */
    readonly reversedByEntryId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Status'
     */
    readonly status: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TaxRateBps'
     */
    readonly taxRateBps: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<KaikeiJournalEntry, KaikeiJournalEntry.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiJournalEntry.Props = keyof KaikeiJournalEntry.Props,
  > = $Osdk.Instance<KaikeiJournalEntry, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiJournalEntry.Props = keyof KaikeiJournalEntry.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface KaikeiJournalEntry extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'KaikeiJournalEntry';
  primaryKeyApiName: 'entryId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: KaikeiJournalEntry.ObjectSet;
    props: KaikeiJournalEntry.Props;
    linksType: KaikeiJournalEntry.Links;
    strictProps: KaikeiJournalEntry.StrictProps;
    requiredProps: 'entryId';
    apiName: 'KaikeiJournalEntry';
    description: undefined;
    displayName: 'Kaikei Journal Entry';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      ledger: $ObjectMetadata.Link<KaikeiLedger, false>;
      linkedInvoices: $ObjectMetadata.Link<KaikeiInvoice, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'entryId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AmountMinor'
       */
      amountMinor: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedById'
       */
      createdById: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedByKind'
       */
      createdByKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreditAccountId'
       */
      creditAccountId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Currency'
       */
      currency: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DebitAccountId'
       */
      debitAccountId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Description'
       */
      description: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EntryDate'
       */
      entryDate: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EntryId'
       */
      entryId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EvidenceIdsJson'
       */
      evidenceIdsJson: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FiscalYear'
       */
      fiscalYear: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LedgerId'
       */
      ledgerId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReversalOfEntryId'
       */
      reversalOfEntryId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReversedByEntryId'
       */
      reversedByEntryId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Status'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TaxRateBps'
       */
      taxRateBps: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.KaikeiJournalEntry';
    status: 'ACTIVE';
    titleProperty: 'description';
    type: 'object';
    visibility: undefined;
  };
}

export const KaikeiJournalEntry = {
  type: 'object',
  apiName: 'KaikeiJournalEntry',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'entryId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.KaikeiJournalEntry',
  },
} satisfies KaikeiJournalEntry & { internalDoNotUseMetadata: { rid: string } } as KaikeiJournalEntry;
