import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { KaikeiLedger } from './KaikeiLedger.js';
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

export namespace KaikeiEvidenceDocument {
  export type PropertyKeys =
    | 'byteLength'
    | 'docKind'
    | 'evidenceId'
    | 'fileName'
    | 'fiscalYear'
    | 'invoiceMatchStatus'
    | 'issuerRegistrationNo'
    | 'ledgerId'
    | 'recordedAt'
    | 'retainedOnLedgerReset'
    | 'sha256'
    | 'storageState';

  export interface Links {
    readonly ledger: $SingleLinkAccessor<KaikeiLedger>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'ByteLength'
     */
    readonly byteLength: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DocKind'
     */
    readonly docKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EvidenceId'
     */
    readonly evidenceId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'FileName'
     */
    readonly fileName: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FiscalYear'
     */
    readonly fiscalYear: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'InvoiceMatchStatus'
     */
    readonly invoiceMatchStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'IssuerRegistrationNo'
     */
    readonly issuerRegistrationNo: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LedgerId'
     */
    readonly ledgerId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RecordedAt'
     */
    readonly recordedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RetainedOnLedgerReset'
     */
    readonly retainedOnLedgerReset: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Sha256'
     */
    readonly sha256: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StorageState'
     */
    readonly storageState: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<KaikeiEvidenceDocument, KaikeiEvidenceDocument.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiEvidenceDocument.Props = keyof KaikeiEvidenceDocument.Props,
  > = $Osdk.Instance<KaikeiEvidenceDocument, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiEvidenceDocument.Props = keyof KaikeiEvidenceDocument.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface KaikeiEvidenceDocument extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'KaikeiEvidenceDocument';
  primaryKeyApiName: 'evidenceId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: KaikeiEvidenceDocument.ObjectSet;
    props: KaikeiEvidenceDocument.Props;
    linksType: KaikeiEvidenceDocument.Links;
    strictProps: KaikeiEvidenceDocument.StrictProps;
    requiredProps: 'evidenceId';
    apiName: 'KaikeiEvidenceDocument';
    description: undefined;
    displayName: 'Kaikei Evidence Document';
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
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'evidenceId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'ByteLength'
       */
      byteLength: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DocKind'
       */
      docKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EvidenceId'
       */
      evidenceId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FileName'
       */
      fileName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FiscalYear'
       */
      fiscalYear: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'InvoiceMatchStatus'
       */
      invoiceMatchStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'IssuerRegistrationNo'
       */
      issuerRegistrationNo: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LedgerId'
       */
      ledgerId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RecordedAt'
       */
      recordedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RetainedOnLedgerReset'
       */
      retainedOnLedgerReset: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Sha256'
       */
      sha256: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StorageState'
       */
      storageState: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.KaikeiEvidenceDocument';
    status: 'ACTIVE';
    titleProperty: 'fileName';
    type: 'object';
    visibility: undefined;
  };
}

export const KaikeiEvidenceDocument = {
  type: 'object',
  apiName: 'KaikeiEvidenceDocument',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'evidenceId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.KaikeiEvidenceDocument',
  },
} satisfies KaikeiEvidenceDocument & { internalDoNotUseMetadata: { rid: string } } as KaikeiEvidenceDocument;
