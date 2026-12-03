import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace requestKaikeiApproval {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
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
    confirmMode: {
      displayName: 'ConfirmMode';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    decidedByHumanId: {
      displayName: 'DecidedByHumanId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    dryRunSummaryJson: {
      displayName: 'DryRunSummaryJson';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    expiresAt: {
      displayName: 'ExpiresAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    honestDisclosure: {
      displayName: 'HonestDisclosure';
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
    requestedById: {
      displayName: 'RequestedById';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    requestedByKind: {
      displayName: 'RequestedByKind';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    status: {
      displayName: 'Status';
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
   * Create an approval card bound to op, target object, and canonical args SHA-256.
   */
  export interface Params {
    readonly approvalId?: ActionParam.PrimitiveType<'string'> | null;

    readonly argsSha256?: ActionParam.PrimitiveType<'string'> | null;

    readonly confirmMode?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly decidedByHumanId?: ActionParam.PrimitiveType<'string'> | null;

    readonly dryRunSummaryJson?: ActionParam.PrimitiveType<'string'> | null;

    readonly expiresAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly honestDisclosure?: ActionParam.PrimitiveType<'string'> | null;

    readonly ledgerId?: ActionParam.PrimitiveType<'string'> | null;

    readonly op?: ActionParam.PrimitiveType<'string'> | null;

    readonly requestedById?: ActionParam.PrimitiveType<'string'> | null;

    readonly requestedByKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly status?: ActionParam.PrimitiveType<'string'> | null;

    readonly targetObjectApiName?: ActionParam.PrimitiveType<'string'> | null;

    readonly targetObjectId?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Create an approval card bound to op, target object, and canonical args SHA-256.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: requestKaikeiApproval.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<requestKaikeiApproval.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Create an approval card bound to op, target object, and canonical args SHA-256.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [approvalId]
 * @param {ActionParam.PrimitiveType<"string">} [argsSha256]
 * @param {ActionParam.PrimitiveType<"string">} [confirmMode]
 * @param {ActionParam.PrimitiveType<"timestamp">} [createdAt]
 * @param {ActionParam.PrimitiveType<"string">} [decidedByHumanId]
 * @param {ActionParam.PrimitiveType<"string">} [dryRunSummaryJson]
 * @param {ActionParam.PrimitiveType<"timestamp">} [expiresAt]
 * @param {ActionParam.PrimitiveType<"string">} [honestDisclosure]
 * @param {ActionParam.PrimitiveType<"string">} [ledgerId]
 * @param {ActionParam.PrimitiveType<"string">} [op]
 * @param {ActionParam.PrimitiveType<"string">} [requestedById]
 * @param {ActionParam.PrimitiveType<"string">} [requestedByKind]
 * @param {ActionParam.PrimitiveType<"string">} [status]
 * @param {ActionParam.PrimitiveType<"string">} [targetObjectApiName]
 * @param {ActionParam.PrimitiveType<"string">} [targetObjectId]
 */
export interface requestKaikeiApproval extends ActionDefinition<requestKaikeiApproval.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'requestKaikeiApproval';
    description: 'Create an approval card bound to op, target object, and canonical args SHA-256.';
    displayName: 'Request Kaikei Approval';
    modifiedEntities: {
      KaikeiApprovalCard: {
        created: true;
        modified: false;
      };
    };
    parameters: requestKaikeiApproval.ParamsDefinition;
    rid: 'ri.action.request-kaikei-approval';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'request-kaikei-approval';

    signatures: requestKaikeiApproval.Signatures;
  };
  apiName: 'requestKaikeiApproval';
  type: 'action';
  unsanitizedApiName: 'request-kaikei-approval';
  osdkMetadata: typeof $osdkMetadata;
}

export const requestKaikeiApproval: requestKaikeiApproval = {
  apiName: 'requestKaikeiApproval',
  type: 'action',
  unsanitizedApiName: 'request-kaikei-approval',
  osdkMetadata: $osdkMetadata,
};
