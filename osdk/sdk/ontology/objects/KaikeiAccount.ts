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

export namespace KaikeiAccount {
  export type PropertyKeys =
    'accountId' | 'active' | 'category' | 'code' | 'ledgerId' | 'nameJa' | 'normalSide' | 'taxCategory';

  export interface Links {
    readonly ledger: $SingleLinkAccessor<KaikeiLedger>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AccountId'
     */
    readonly accountId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'Active'
     */
    readonly active: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Category'
     */
    readonly category: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Code'
     */
    readonly code: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LedgerId'
     */
    readonly ledgerId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'NameJa'
     */
    readonly nameJa: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'NormalSide'
     */
    readonly normalSide: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TaxCategory'
     */
    readonly taxCategory: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<KaikeiAccount, KaikeiAccount.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiAccount.Props = keyof KaikeiAccount.Props,
  > = $Osdk.Instance<KaikeiAccount, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiAccount.Props = keyof KaikeiAccount.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface KaikeiAccount extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'KaikeiAccount';
  primaryKeyApiName: 'accountId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: KaikeiAccount.ObjectSet;
    props: KaikeiAccount.Props;
    linksType: KaikeiAccount.Links;
    strictProps: KaikeiAccount.StrictProps;
    requiredProps: 'accountId';
    apiName: 'KaikeiAccount';
    description: undefined;
    displayName: 'Kaikei Account';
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
    primaryKeyApiName: 'accountId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AccountId'
       */
      accountId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Active'
       */
      active: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Category'
       */
      category: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Code'
       */
      code: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LedgerId'
       */
      ledgerId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'NameJa'
       */
      nameJa: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'NormalSide'
       */
      normalSide: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TaxCategory'
       */
      taxCategory: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.KaikeiAccount';
    status: 'ACTIVE';
    titleProperty: 'nameJa';
    type: 'object';
    visibility: undefined;
  };
}

export const KaikeiAccount = {
  type: 'object',
  apiName: 'KaikeiAccount',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'accountId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.KaikeiAccount',
  },
} satisfies KaikeiAccount & { internalDoNotUseMetadata: { rid: string } } as KaikeiAccount;
