import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace updateTaxFilingDraft {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    filingId: {
      displayName: 'FilingId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    filingPeriodEnd: {
      displayName: 'FilingPeriodEnd';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    filingPeriodStart: {
      displayName: 'FilingPeriodStart';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    inputTax: {
      displayName: 'InputTax';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    ledgerId: {
      displayName: 'LedgerId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    netTax: {
      displayName: 'NetTax';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    outputTax: {
      displayName: 'OutputTax';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Update the consumption tax breakdown and net tax amount on a tax filing draft before approval.
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly filingId: ActionParam.PrimitiveType<'string'>;

    readonly filingPeriodEnd: ActionParam.PrimitiveType<'string'>;

    readonly filingPeriodStart: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly inputTax?: ActionParam.PrimitiveType<'double'> | null;

    readonly ledgerId: ActionParam.PrimitiveType<'string'>;

    readonly netTax?: ActionParam.PrimitiveType<'double'> | null;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly outputTax?: ActionParam.PrimitiveType<'double'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Update the consumption tax breakdown and net tax amount on a tax filing draft before approval.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updateTaxFilingDraft.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updateTaxFilingDraft.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Update the consumption tax breakdown and net tax amount on a tax filing draft before approval.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} filingId
 * @param {ActionParam.PrimitiveType<"string">} filingPeriodEnd
 * @param {ActionParam.PrimitiveType<"string">} filingPeriodStart
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"double">} [inputTax]
 * @param {ActionParam.PrimitiveType<"string">} ledgerId
 * @param {ActionParam.PrimitiveType<"double">} [netTax]
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"double">} [outputTax]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface updateTaxFilingDraft extends ActionDefinition<updateTaxFilingDraft.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateTaxFilingDraft';
    description: 'Update the consumption tax breakdown and net tax amount on a tax filing draft before approval.';
    displayName: 'Update Tax Filing Draft';
    modifiedEntities: {
      KaikeiTaxFilingDraft: {
        created: true;
        modified: false;
      };
    };
    parameters: updateTaxFilingDraft.ParamsDefinition;
    rid: 'ri.action.update-tax-filing-draft';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-tax-filing-draft';

    signatures: updateTaxFilingDraft.Signatures;
  };
  apiName: 'updateTaxFilingDraft';
  type: 'action';
  unsanitizedApiName: 'update-tax-filing-draft';
  osdkMetadata: typeof $osdkMetadata;
}

export const updateTaxFilingDraft: updateTaxFilingDraft = {
  apiName: 'updateTaxFilingDraft',
  type: 'action',
  unsanitizedApiName: 'update-tax-filing-draft',
  osdkMetadata: $osdkMetadata,
};
