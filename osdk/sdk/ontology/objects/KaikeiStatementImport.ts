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

export namespace KaikeiStatementImport {
  export type PropertyKeys =
    'importedAt' | 'importId' | 'ledgerId' | 'reconciledCount' | 'rowCount' | 'sha256' | 'sourceKind' | 'status';

  export interface Links {
    readonly ledger: $SingleLinkAccessor<KaikeiLedger>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'ImportedAt'
     */
    readonly importedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ImportId'
     */
    readonly importId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'LedgerId'
     */
    readonly ledgerId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReconciledCount'
     */
    readonly reconciledCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RowCount'
     */
    readonly rowCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Sha256'
     */
    readonly sha256: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SourceKind'
     */
    readonly sourceKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Status'
     */
    readonly status: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<KaikeiStatementImport, KaikeiStatementImport.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiStatementImport.Props = keyof KaikeiStatementImport.Props,
  > = $Osdk.Instance<KaikeiStatementImport, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiStatementImport.Props = keyof KaikeiStatementImport.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface KaikeiStatementImport extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'KaikeiStatementImport';
  primaryKeyApiName: 'importId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: KaikeiStatementImport.ObjectSet;
    props: KaikeiStatementImport.Props;
    linksType: KaikeiStatementImport.Links;
    strictProps: KaikeiStatementImport.StrictProps;
    requiredProps: 'importId';
    apiName: 'KaikeiStatementImport';
    description: undefined;
    displayName: 'Kaikei Statement Import';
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
    primaryKeyApiName: 'importId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'ImportedAt'
       */
      importedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ImportId'
       */
      importId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LedgerId'
       */
      ledgerId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReconciledCount'
       */
      reconciledCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RowCount'
       */
      rowCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Sha256'
       */
      sha256: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SourceKind'
       */
      sourceKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Status'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.KaikeiStatementImport';
    status: 'ACTIVE';
    titleProperty: 'sourceKind';
    type: 'object';
    visibility: undefined;
  };
}

export const KaikeiStatementImport = {
  type: 'object',
  apiName: 'KaikeiStatementImport',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'importId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.KaikeiStatementImport',
  },
} satisfies KaikeiStatementImport & { internalDoNotUseMetadata: { rid: string } } as KaikeiStatementImport;
