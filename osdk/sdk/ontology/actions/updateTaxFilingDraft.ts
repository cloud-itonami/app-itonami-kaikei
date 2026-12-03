import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { KaikeiTaxFilingDraft } from '../objects/KaikeiTaxFilingDraft.js';

export namespace updateTaxFilingDraft {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    approvedByHumanId: {
      displayName: 'ApprovedByHumanId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    autoSubmitProhibited: {
      displayName: 'AutoSubmitProhibited';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    deductionsMinor: {
      displayName: 'DeductionsMinor';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    estimatedTaxMinor: {
      displayName: 'EstimatedTaxMinor';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    fiscalYear: {
      displayName: 'FiscalYear';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    grossIncomeMinor: {
      displayName: 'GrossIncomeMinor';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    ledgerId: {
      displayName: 'LedgerId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    manualChecklistCompleted: {
      displayName: 'ManualChecklistCompleted';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<KaikeiTaxFilingDraft>;
    };
    preparedById: {
      displayName: 'PreparedById';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    preparedByKind: {
      displayName: 'PreparedByKind';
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
    taxType: {
      displayName: 'TaxType';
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
  };

  /**
   * Record human approval and manual submission checklist completion for a tax filing draft.
   */
  export interface Params {
    readonly approvedByHumanId?: ActionParam.PrimitiveType<'string'> | null;

    readonly autoSubmitProhibited?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly deductionsMinor?: ActionParam.PrimitiveType<'integer'> | null;

    readonly estimatedTaxMinor?: ActionParam.PrimitiveType<'integer'> | null;

    readonly fiscalYear?: ActionParam.PrimitiveType<'integer'> | null;

    readonly grossIncomeMinor?: ActionParam.PrimitiveType<'integer'> | null;

    readonly ledgerId?: ActionParam.PrimitiveType<'string'> | null;

    readonly manualChecklistCompleted?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<KaikeiTaxFilingDraft>;

    readonly preparedById?: ActionParam.PrimitiveType<'string'> | null;

    readonly preparedByKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly status?: ActionParam.PrimitiveType<'string'> | null;

    readonly taxType?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record human approval and manual submission checklist completion for a tax filing draft.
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
 * Record human approval and manual submission checklist completion for a tax filing draft.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [approvedByHumanId]
 * @param {ActionParam.PrimitiveType<"boolean">} [autoSubmitProhibited]
 * @param {ActionParam.PrimitiveType<"integer">} [deductionsMinor]
 * @param {ActionParam.PrimitiveType<"integer">} [estimatedTaxMinor]
 * @param {ActionParam.PrimitiveType<"integer">} [fiscalYear]
 * @param {ActionParam.PrimitiveType<"integer">} [grossIncomeMinor]
 * @param {ActionParam.PrimitiveType<"string">} [ledgerId]
 * @param {ActionParam.PrimitiveType<"boolean">} [manualChecklistCompleted]
 * @param {ActionParam.ObjectType<KaikeiTaxFilingDraft>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"string">} [preparedById]
 * @param {ActionParam.PrimitiveType<"string">} [preparedByKind]
 * @param {ActionParam.PrimitiveType<"string">} [status]
 * @param {ActionParam.PrimitiveType<"string">} [taxType]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 */
export interface updateTaxFilingDraft extends ActionDefinition<updateTaxFilingDraft.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateTaxFilingDraft';
    description: 'Record human approval and manual submission checklist completion for a tax filing draft.';
    displayName: 'Update Tax Filing Draft';
    modifiedEntities: {
      KaikeiTaxFilingDraft: {
        created: false;
        modified: true;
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
