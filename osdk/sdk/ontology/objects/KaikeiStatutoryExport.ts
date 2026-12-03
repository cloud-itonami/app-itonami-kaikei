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

export namespace KaikeiStatutoryExport {
  export type PropertyKeys =
    | 'entryCount'
    | 'exportedAt'
    | 'exportedByKind'
    | 'exportId'
    | 'fiscalYear'
    | 'format'
    | 'ledgerId'
    | 'sha256'
    | 'unmaskedStatutoryFields';

  export interface Links {
    readonly ledger: $SingleLinkAccessor<KaikeiLedger>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'EntryCount'
     */
    readonly entryCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExportedAt'
     */
    readonly exportedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExportedByKind'
     */
    readonly exportedByKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExportId'
     */
    readonly exportId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'FiscalYear'
     */
    readonly fiscalYear: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Format'
     */
    readonly format: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LedgerId'
     */
    readonly ledgerId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Sha256'
     */
    readonly sha256: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UnmaskedStatutoryFields'
     */
    readonly unmaskedStatutoryFields: $PropType['boolean'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<KaikeiStatutoryExport, KaikeiStatutoryExport.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiStatutoryExport.Props = keyof KaikeiStatutoryExport.Props,
  > = $Osdk.Instance<KaikeiStatutoryExport, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiStatutoryExport.Props = keyof KaikeiStatutoryExport.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface KaikeiStatutoryExport extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'KaikeiStatutoryExport';
  primaryKeyApiName: 'exportId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: KaikeiStatutoryExport.ObjectSet;
    props: KaikeiStatutoryExport.Props;
    linksType: KaikeiStatutoryExport.Links;
    strictProps: KaikeiStatutoryExport.StrictProps;
    requiredProps: 'exportId';
    apiName: 'KaikeiStatutoryExport';
    description: undefined;
    displayName: 'Kaikei Statutory Export';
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
    primaryKeyApiName: 'exportId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'EntryCount'
       */
      entryCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExportedAt'
       */
      exportedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExportedByKind'
       */
      exportedByKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExportId'
       */
      exportId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FiscalYear'
       */
      fiscalYear: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Format'
       */
      format: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LedgerId'
       */
      ledgerId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Sha256'
       */
      sha256: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UnmaskedStatutoryFields'
       */
      unmaskedStatutoryFields: $PropertyDef<'boolean', 'nullable', 'single'>;
    };
    rid: 'ri.KaikeiStatutoryExport';
    status: 'ACTIVE';
    titleProperty: 'format';
    type: 'object';
    visibility: undefined;
  };
}

export const KaikeiStatutoryExport = {
  type: 'object',
  apiName: 'KaikeiStatutoryExport',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'exportId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.KaikeiStatutoryExport',
  },
} satisfies KaikeiStatutoryExport & { internalDoNotUseMetadata: { rid: string } } as KaikeiStatutoryExport;
