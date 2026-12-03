import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { KaikeiLedger } from './KaikeiLedger.js';
import type { KaikeiAuditRecord } from './KaikeiAuditRecord.js';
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

export namespace KaikeiApprovalCard {
  export type PropertyKeys =
    | 'approvalId'
    | 'argsSha256'
    | 'confirmMode'
    | 'createdAt'
    | 'decidedByHumanId'
    | 'dryRunSummaryJson'
    | 'expiresAt'
    | 'honestDisclosure'
    | 'ledgerId'
    | 'op'
    | 'requestedById'
    | 'requestedByKind'
    | 'status'
    | 'targetObjectApiName'
    | 'targetObjectId';

  export interface Links {
    readonly auditRecords: KaikeiAuditRecord.ObjectSet;
    readonly ledger: $SingleLinkAccessor<KaikeiLedger>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'ApprovalId'
     */
    readonly approvalId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ArgsSha256'
     */
    readonly argsSha256: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ConfirmMode'
     */
    readonly confirmMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DecidedByHumanId'
     */
    readonly decidedByHumanId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DryRunSummaryJson'
     */
    readonly dryRunSummaryJson: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExpiresAt'
     */
    readonly expiresAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'HonestDisclosure'
     */
    readonly honestDisclosure: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LedgerId'
     */
    readonly ledgerId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Op'
     */
    readonly op: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RequestedById'
     */
    readonly requestedById: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RequestedByKind'
     */
    readonly requestedByKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Status'
     */
    readonly status: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TargetObjectApiName'
     */
    readonly targetObjectApiName: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TargetObjectId'
     */
    readonly targetObjectId: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<KaikeiApprovalCard, KaikeiApprovalCard.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiApprovalCard.Props = keyof KaikeiApprovalCard.Props,
  > = $Osdk.Instance<KaikeiApprovalCard, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiApprovalCard.Props = keyof KaikeiApprovalCard.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface KaikeiApprovalCard extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'KaikeiApprovalCard';
  primaryKeyApiName: 'approvalId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: KaikeiApprovalCard.ObjectSet;
    props: KaikeiApprovalCard.Props;
    linksType: KaikeiApprovalCard.Links;
    strictProps: KaikeiApprovalCard.StrictProps;
    requiredProps: 'approvalId';
    apiName: 'KaikeiApprovalCard';
    description: undefined;
    displayName: 'Kaikei Approval Card';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      auditRecords: $ObjectMetadata.Link<KaikeiAuditRecord, true>;
      ledger: $ObjectMetadata.Link<KaikeiLedger, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'approvalId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'ApprovalId'
       */
      approvalId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ArgsSha256'
       */
      argsSha256: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ConfirmMode'
       */
      confirmMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DecidedByHumanId'
       */
      decidedByHumanId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DryRunSummaryJson'
       */
      dryRunSummaryJson: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExpiresAt'
       */
      expiresAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'HonestDisclosure'
       */
      honestDisclosure: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LedgerId'
       */
      ledgerId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Op'
       */
      op: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RequestedById'
       */
      requestedById: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RequestedByKind'
       */
      requestedByKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Status'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TargetObjectApiName'
       */
      targetObjectApiName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TargetObjectId'
       */
      targetObjectId: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.KaikeiApprovalCard';
    status: 'ACTIVE';
    titleProperty: 'op';
    type: 'object';
    visibility: undefined;
  };
}

export const KaikeiApprovalCard = {
  type: 'object',
  apiName: 'KaikeiApprovalCard',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'approvalId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.KaikeiApprovalCard',
  },
} satisfies KaikeiApprovalCard & { internalDoNotUseMetadata: { rid: string } } as KaikeiApprovalCard;
