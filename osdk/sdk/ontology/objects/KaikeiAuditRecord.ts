import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { KaikeiLedger } from './KaikeiLedger.js';
import type { KaikeiApprovalCard } from './KaikeiApprovalCard.js';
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

export namespace KaikeiAuditRecord {
  export type PropertyKeys =
    | 'actionApiName'
    | 'actorId'
    | 'actorKind'
    | 'approvalId'
    | 'argsSha256'
    | 'auditId'
    | 'ledgerId'
    | 'op'
    | 'outcome'
    | 'recordedAt'
    | 'retainedOnReset'
    | 'seq'
    | 'summary'
    | 'targetObjectApiName'
    | 'targetObjectId';

  export interface Links {
    readonly approvalCard: $SingleLinkAccessor<KaikeiApprovalCard>;
    readonly ledger: $SingleLinkAccessor<KaikeiLedger>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'ActionApiName'
     */
    readonly actionApiName: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ActorId'
     */
    readonly actorId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ActorKind'
     */
    readonly actorKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ApprovalId'
     */
    readonly approvalId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ArgsSha256'
     */
    readonly argsSha256: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'AuditId'
     */
    readonly auditId: $PropType['string'];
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
     *   display name: 'Outcome'
     */
    readonly outcome: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RecordedAt'
     */
    readonly recordedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RetainedOnReset'
     */
    readonly retainedOnReset: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Seq'
     */
    readonly seq: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Summary'
     */
    readonly summary: $PropType['string'] | undefined;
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

  export interface ObjectSet extends $ObjectSet<KaikeiAuditRecord, KaikeiAuditRecord.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiAuditRecord.Props = keyof KaikeiAuditRecord.Props,
  > = $Osdk.Instance<KaikeiAuditRecord, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiAuditRecord.Props = keyof KaikeiAuditRecord.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface KaikeiAuditRecord extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'KaikeiAuditRecord';
  primaryKeyApiName: 'auditId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: KaikeiAuditRecord.ObjectSet;
    props: KaikeiAuditRecord.Props;
    linksType: KaikeiAuditRecord.Links;
    strictProps: KaikeiAuditRecord.StrictProps;
    requiredProps: 'auditId';
    apiName: 'KaikeiAuditRecord';
    description: undefined;
    displayName: 'Kaikei Audit Record';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      approvalCard: $ObjectMetadata.Link<KaikeiApprovalCard, false>;
      ledger: $ObjectMetadata.Link<KaikeiLedger, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'auditId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'ActionApiName'
       */
      actionApiName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ActorId'
       */
      actorId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ActorKind'
       */
      actorKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ApprovalId'
       */
      approvalId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ArgsSha256'
       */
      argsSha256: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'AuditId'
       */
      auditId: $PropertyDef<'string', 'non-nullable', 'single'>;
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
       *   display name: 'Outcome'
       */
      outcome: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RecordedAt'
       */
      recordedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RetainedOnReset'
       */
      retainedOnReset: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Seq'
       */
      seq: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Summary'
       */
      summary: $PropertyDef<'string', 'nullable', 'single'>;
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
    rid: 'ri.KaikeiAuditRecord';
    status: 'ACTIVE';
    titleProperty: 'op';
    type: 'object';
    visibility: undefined;
  };
}

export const KaikeiAuditRecord = {
  type: 'object',
  apiName: 'KaikeiAuditRecord',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'auditId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.KaikeiAuditRecord',
  },
} satisfies KaikeiAuditRecord & { internalDoNotUseMetadata: { rid: string } } as KaikeiAuditRecord;
