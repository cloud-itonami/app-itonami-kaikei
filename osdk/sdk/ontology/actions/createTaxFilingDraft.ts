import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createTaxFilingDraft {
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
    filingId: {
      displayName: 'FilingId';
      multiplicity: false;
      nullable: true;
      type: 'string';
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
   * Create an isolated fiscal-year tax filing draft (AWAI-4076; autoSubmitProhibited=true).
   */
  export interface Params {
    readonly approvedByHumanId?: ActionParam.PrimitiveType<'string'> | null;

    readonly autoSubmitProhibited?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly deductionsMinor?: ActionParam.PrimitiveType<'integer'> | null;

    readonly estimatedTaxMinor?: ActionParam.PrimitiveType<'integer'> | null;

    readonly filingId?: ActionParam.PrimitiveType<'string'> | null;

    readonly fiscalYear?: ActionParam.PrimitiveType<'integer'> | null;

    readonly grossIncomeMinor?: ActionParam.PrimitiveType<'integer'> | null;

    readonly ledgerId?: ActionParam.PrimitiveType<'string'> | null;

    readonly manualChecklistCompleted?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly preparedById?: ActionParam.PrimitiveType<'string'> | null;

    readonly preparedByKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly status?: ActionParam.PrimitiveType<'string'> | null;

    readonly taxType?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Create an isolated fiscal-year tax filing draft (AWAI-4076; autoSubmitProhibited=true).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: createTaxFilingDraft.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createTaxFilingDraft.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Create an isolated fiscal-year tax filing draft (AWAI-4076; autoSubmitProhibited=true).
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [approvedByHumanId]
 * @param {ActionParam.PrimitiveType<"boolean">} [autoSubmitProhibited]
 * @param {ActionParam.PrimitiveType<"integer">} [deductionsMinor]
 * @param {ActionParam.PrimitiveType<"integer">} [estimatedTaxMinor]
 * @param {ActionParam.PrimitiveType<"string">} [filingId]
 * @param {ActionParam.PrimitiveType<"integer">} [fiscalYear]
 * @param {ActionParam.PrimitiveType<"integer">} [grossIncomeMinor]
 * @param {ActionParam.PrimitiveType<"string">} [ledgerId]
 * @param {ActionParam.PrimitiveType<"boolean">} [manualChecklistCompleted]
 * @param {ActionParam.PrimitiveType<"string">} [preparedById]
 * @param {ActionParam.PrimitiveType<"string">} [preparedByKind]
 * @param {ActionParam.PrimitiveType<"string">} [status]
 * @param {ActionParam.PrimitiveType<"string">} [taxType]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 */
export interface createTaxFilingDraft extends ActionDefinition<createTaxFilingDraft.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createTaxFilingDraft';
    description: 'Create an isolated fiscal-year tax filing draft (AWAI-4076; autoSubmitProhibited=true).';
    displayName: 'Create Tax Filing Draft';
    modifiedEntities: {
      KaikeiTaxFilingDraft: {
        created: true;
        modified: false;
      };
    };
    parameters: createTaxFilingDraft.ParamsDefinition;
    rid: 'ri.action.create-tax-filing-draft';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-tax-filing-draft';

    signatures: createTaxFilingDraft.Signatures;
  };
  apiName: 'createTaxFilingDraft';
  type: 'action';
  unsanitizedApiName: 'create-tax-filing-draft';
  osdkMetadata: typeof $osdkMetadata;
}

export const createTaxFilingDraft: createTaxFilingDraft = {
  apiName: 'createTaxFilingDraft',
  type: 'action',
  unsanitizedApiName: 'create-tax-filing-draft',
  osdkMetadata: $osdkMetadata,
};
