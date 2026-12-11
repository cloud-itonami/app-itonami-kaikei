import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { KaikeiApprovalCard } from '../objects/KaikeiApprovalCard.js';

export namespace decideKaikeiApproval {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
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
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<KaikeiApprovalCard>;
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
   * Record a human approval or denial decision on a Kaikei approval card.
   */
  export interface Params {
    readonly argsSha256?: ActionParam.PrimitiveType<'string'> | null;

    readonly confirmMode?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly decidedByHumanId?: ActionParam.PrimitiveType<'string'> | null;

    readonly dryRunSummaryJson?: ActionParam.PrimitiveType<'string'> | null;

    readonly expiresAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly honestDisclosure?: ActionParam.PrimitiveType<'string'> | null;

    readonly ledgerId?: ActionParam.PrimitiveType<'string'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<KaikeiApprovalCard>;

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
     * Record a human approval or denial decision on a Kaikei approval card.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: decideKaikeiApproval.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<decideKaikeiApproval.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record a human approval or denial decision on a Kaikei approval card.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [argsSha256]
 * @param {ActionParam.PrimitiveType<"string">} [confirmMode]
 * @param {ActionParam.PrimitiveType<"timestamp">} [createdAt]
 * @param {ActionParam.PrimitiveType<"string">} [decidedByHumanId]
 * @param {ActionParam.PrimitiveType<"string">} [dryRunSummaryJson]
 * @param {ActionParam.PrimitiveType<"timestamp">} [expiresAt]
 * @param {ActionParam.PrimitiveType<"string">} [honestDisclosure]
 * @param {ActionParam.PrimitiveType<"string">} [ledgerId]
 * @param {ActionParam.ObjectType<KaikeiApprovalCard>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"string">} [op]
 * @param {ActionParam.PrimitiveType<"string">} [requestedById]
 * @param {ActionParam.PrimitiveType<"string">} [requestedByKind]
 * @param {ActionParam.PrimitiveType<"string">} [status]
 * @param {ActionParam.PrimitiveType<"string">} [targetObjectApiName]
 * @param {ActionParam.PrimitiveType<"string">} [targetObjectId]
 */
export interface decideKaikeiApproval extends ActionDefinition<decideKaikeiApproval.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'decideKaikeiApproval';
    description: 'Record a human approval or denial decision on a Kaikei approval card.';
    displayName: 'Decide Kaikei Approval';
    modifiedEntities: {
      KaikeiApprovalCard: {
        created: false;
        modified: true;
      };
    };
    parameters: decideKaikeiApproval.ParamsDefinition;
    rid: 'ri.action.decide-kaikei-approval';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'decide-kaikei-approval';

    signatures: decideKaikeiApproval.Signatures;
  };
  apiName: 'decideKaikeiApproval';
  type: 'action';
  unsanitizedApiName: 'decide-kaikei-approval';
  osdkMetadata: typeof $osdkMetadata;
}

export const decideKaikeiApproval: decideKaikeiApproval = {
  apiName: 'decideKaikeiApproval',
  type: 'action',
  unsanitizedApiName: 'decide-kaikei-approval',
  osdkMetadata: $osdkMetadata,
};
