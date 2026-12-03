import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { KaikeiLedger } from './KaikeiLedger.js';
import type { KaikeiJournalEntry } from './KaikeiJournalEntry.js';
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

export namespace KaikeiInvoice {
  export type PropertyKeys =
    | 'counterpartyName'
    | 'direction'
    | 'dueDate'
    | 'invoiceId'
    | 'journalEntryId'
    | 'ledgerId'
    | 'qualifiedInvoiceValid'
    | 'registrationNumber'
    | 'status'
    | 'subtotalMinor'
    | 'taxMinor'
    | 'totalMinor'
    | 'updatedAt';

  export interface Links {
    readonly journalEntry: $SingleLinkAccessor<KaikeiJournalEntry>;
    readonly ledger: $SingleLinkAccessor<KaikeiLedger>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'CounterpartyName'
     */
    readonly counterpartyName: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Direction'
     */
    readonly direction: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DueDate'
     */
    readonly dueDate: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'InvoiceId'
     */
    readonly invoiceId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'JournalEntryId'
     */
    readonly journalEntryId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LedgerId'
     */
    readonly ledgerId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'QualifiedInvoiceValid'
     */
    readonly qualifiedInvoiceValid: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RegistrationNumber'
     */
    readonly registrationNumber: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Status'
     */
    readonly status: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SubtotalMinor'
     */
    readonly subtotalMinor: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TaxMinor'
     */
    readonly taxMinor: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TotalMinor'
     */
    readonly totalMinor: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<KaikeiInvoice, KaikeiInvoice.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiInvoice.Props = keyof KaikeiInvoice.Props,
  > = $Osdk.Instance<KaikeiInvoice, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiInvoice.Props = keyof KaikeiInvoice.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface KaikeiInvoice extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'KaikeiInvoice';
  primaryKeyApiName: 'invoiceId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: KaikeiInvoice.ObjectSet;
    props: KaikeiInvoice.Props;
    linksType: KaikeiInvoice.Links;
    strictProps: KaikeiInvoice.StrictProps;
    requiredProps: 'invoiceId';
    apiName: 'KaikeiInvoice';
    description: undefined;
    displayName: 'Kaikei Invoice';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      journalEntry: $ObjectMetadata.Link<KaikeiJournalEntry, false>;
      ledger: $ObjectMetadata.Link<KaikeiLedger, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'invoiceId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'CounterpartyName'
       */
      counterpartyName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Direction'
       */
      direction: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DueDate'
       */
      dueDate: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'InvoiceId'
       */
      invoiceId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'JournalEntryId'
       */
      journalEntryId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LedgerId'
       */
      ledgerId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'QualifiedInvoiceValid'
       */
      qualifiedInvoiceValid: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RegistrationNumber'
       */
      registrationNumber: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Status'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SubtotalMinor'
       */
      subtotalMinor: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TaxMinor'
       */
      taxMinor: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TotalMinor'
       */
      totalMinor: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.KaikeiInvoice';
    status: 'ACTIVE';
    titleProperty: 'counterpartyName';
    type: 'object';
    visibility: undefined;
  };
}

export const KaikeiInvoice = {
  type: 'object',
  apiName: 'KaikeiInvoice',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'invoiceId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.KaikeiInvoice',
  },
} satisfies KaikeiInvoice & { internalDoNotUseMetadata: { rid: string } } as KaikeiInvoice;
