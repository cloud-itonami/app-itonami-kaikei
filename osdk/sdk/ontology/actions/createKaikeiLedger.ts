import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createKaikeiLedger {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    accountingStandard: {
      displayName: 'AccountingStandard';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    currency: {
      displayName: 'Currency';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    entityName: {
      displayName: 'EntityName';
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
    lastSeq: {
      displayName: 'LastSeq';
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
    retentionBoundaryPolicy: {
      displayName: 'RetentionBoundaryPolicy';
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
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
  };

  /**
   * Create a fiscal-year accounting ledger with explicit reset retention boundary.
   */
  export interface Params {
    readonly accountingStandard?: ActionParam.PrimitiveType<'string'> | null;

    readonly currency?: ActionParam.PrimitiveType<'string'> | null;

    readonly entityName?: ActionParam.PrimitiveType<'string'> | null;

    readonly fiscalYear?: ActionParam.PrimitiveType<'integer'> | null;

    readonly lastSeq?: ActionParam.PrimitiveType<'integer'> | null;

    readonly ledgerId?: ActionParam.PrimitiveType<'string'> | null;

    readonly retentionBoundaryPolicy?: ActionParam.PrimitiveType<'string'> | null;

    readonly status?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Create a fiscal-year accounting ledger with explicit reset retention boundary.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: createKaikeiLedger.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createKaikeiLedger.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Create a fiscal-year accounting ledger with explicit reset retention boundary.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [accountingStandard]
 * @param {ActionParam.PrimitiveType<"string">} [currency]
 * @param {ActionParam.PrimitiveType<"string">} [entityName]
 * @param {ActionParam.PrimitiveType<"integer">} [fiscalYear]
 * @param {ActionParam.PrimitiveType<"integer">} [lastSeq]
 * @param {ActionParam.PrimitiveType<"string">} [ledgerId]
 * @param {ActionParam.PrimitiveType<"string">} [retentionBoundaryPolicy]
 * @param {ActionParam.PrimitiveType<"string">} [status]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 */
export interface createKaikeiLedger extends ActionDefinition<createKaikeiLedger.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createKaikeiLedger';
    description: 'Create a fiscal-year accounting ledger with explicit reset retention boundary.';
    displayName: 'Create Kaikei Ledger';
    modifiedEntities: {
      KaikeiLedger: {
        created: true;
        modified: false;
      };
    };
    parameters: createKaikeiLedger.ParamsDefinition;
    rid: 'ri.action.create-kaikei-ledger';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-kaikei-ledger';

    signatures: createKaikeiLedger.Signatures;
  };
  apiName: 'createKaikeiLedger';
  type: 'action';
  unsanitizedApiName: 'create-kaikei-ledger';
  osdkMetadata: typeof $osdkMetadata;
}

export const createKaikeiLedger: createKaikeiLedger = {
  apiName: 'createKaikeiLedger',
  type: 'action',
  unsanitizedApiName: 'create-kaikei-ledger',
  osdkMetadata: $osdkMetadata,
};
