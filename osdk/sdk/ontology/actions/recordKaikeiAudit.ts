import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordKaikeiAudit {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    actionApiName: {
      displayName: 'ActionApiName';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    actorId: {
      displayName: 'ActorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    actorKind: {
      displayName: 'ActorKind';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    approvalId: {
      displayName: 'ApprovalId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    argsSha256: {
      displayName: 'ArgsSha256';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    auditId: {
      displayName: 'AuditId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    ledgerId: {
      displayName: 'LedgerId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    op: {
      displayName: 'Op';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    outcome: {
      displayName: 'Outcome';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    recordedAt: {
      displayName: 'RecordedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    retainedOnReset: {
      displayName: 'RetainedOnReset';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    seq: {
      displayName: 'Seq';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    summary: {
      displayName: 'Summary';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    targetObjectApiName: {
      displayName: 'TargetObjectApiName';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    targetObjectId: {
      displayName: 'TargetObjectId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Append an immutable audit record retained across ledger resets.
   */
  export interface Params {
    readonly actionApiName?: ActionParam.PrimitiveType<'string'> | null;

    readonly actorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly actorKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly approvalId?: ActionParam.PrimitiveType<'string'> | null;

    readonly argsSha256?: ActionParam.PrimitiveType<'string'> | null;

    readonly auditId?: ActionParam.PrimitiveType<'string'> | null;

    readonly ledgerId?: ActionParam.PrimitiveType<'string'> | null;

    readonly op?: ActionParam.PrimitiveType<'string'> | null;

    readonly outcome?: ActionParam.PrimitiveType<'string'> | null;

    readonly recordedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly retainedOnReset?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly seq?: ActionParam.PrimitiveType<'integer'> | null;

    readonly summary?: ActionParam.PrimitiveType<'string'> | null;

    readonly targetObjectApiName?: ActionParam.PrimitiveType<'string'> | null;

    readonly targetObjectId?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Append an immutable audit record retained across ledger resets.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordKaikeiAudit.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordKaikeiAudit.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Append an immutable audit record retained across ledger resets.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [actionApiName]
 * @param {ActionParam.PrimitiveType<"string">} [actorId]
 * @param {ActionParam.PrimitiveType<"string">} [actorKind]
 * @param {ActionParam.PrimitiveType<"string">} [approvalId]
 * @param {ActionParam.PrimitiveType<"string">} [argsSha256]
 * @param {ActionParam.PrimitiveType<"string">} [auditId]
 * @param {ActionParam.PrimitiveType<"string">} [ledgerId]
 * @param {ActionParam.PrimitiveType<"string">} [op]
 * @param {ActionParam.PrimitiveType<"string">} [outcome]
 * @param {ActionParam.PrimitiveType<"timestamp">} [recordedAt]
 * @param {ActionParam.PrimitiveType<"boolean">} [retainedOnReset]
 * @param {ActionParam.PrimitiveType<"integer">} [seq]
 * @param {ActionParam.PrimitiveType<"string">} [summary]
 * @param {ActionParam.PrimitiveType<"string">} [targetObjectApiName]
 * @param {ActionParam.PrimitiveType<"string">} [targetObjectId]
 */
export interface recordKaikeiAudit extends ActionDefinition<recordKaikeiAudit.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordKaikeiAudit';
    description: 'Append an immutable audit record retained across ledger resets.';
    displayName: 'Record Kaikei Audit';
    modifiedEntities: {
      KaikeiAuditRecord: {
        created: true;
        modified: false;
      };
    };
    parameters: recordKaikeiAudit.ParamsDefinition;
    rid: 'ri.action.record-kaikei-audit';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-kaikei-audit';

    signatures: recordKaikeiAudit.Signatures;
  };
  apiName: 'recordKaikeiAudit';
  type: 'action';
  unsanitizedApiName: 'record-kaikei-audit';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordKaikeiAudit: recordKaikeiAudit = {
  apiName: 'recordKaikeiAudit',
  type: 'action',
  unsanitizedApiName: 'record-kaikei-audit',
  osdkMetadata: $osdkMetadata,
};
