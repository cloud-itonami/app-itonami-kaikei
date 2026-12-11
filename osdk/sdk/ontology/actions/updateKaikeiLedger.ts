import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { KaikeiLedger } from '../objects/KaikeiLedger.js';

export namespace updateKaikeiLedger {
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
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<KaikeiLedger>;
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
   * Update ledger sequence counter or reset status while preserving retained audit/evidence boundaries.
   */
  export interface Params {
    readonly accountingStandard?: ActionParam.PrimitiveType<'string'> | null;

    readonly currency?: ActionParam.PrimitiveType<'string'> | null;

    readonly entityName?: ActionParam.PrimitiveType<'string'> | null;

    readonly fiscalYear?: ActionParam.PrimitiveType<'integer'> | null;

    readonly lastSeq?: ActionParam.PrimitiveType<'integer'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<KaikeiLedger>;

    readonly retentionBoundaryPolicy?: ActionParam.PrimitiveType<'string'> | null;

    readonly status?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Update ledger sequence counter or reset status while preserving retained audit/evidence boundaries.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updateKaikeiLedger.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updateKaikeiLedger.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Update ledger sequence counter or reset status while preserving retained audit/evidence boundaries.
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
 * @param {ActionParam.ObjectType<KaikeiLedger>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"string">} [retentionBoundaryPolicy]
 * @param {ActionParam.PrimitiveType<"string">} [status]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 */
export interface updateKaikeiLedger extends ActionDefinition<updateKaikeiLedger.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateKaikeiLedger';
    description: 'Update ledger sequence counter or reset status while preserving retained audit/evidence boundaries.';
    displayName: 'Update Kaikei Ledger';
    modifiedEntities: {
      KaikeiLedger: {
        created: false;
        modified: true;
      };
    };
    parameters: updateKaikeiLedger.ParamsDefinition;
    rid: 'ri.action.update-kaikei-ledger';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-kaikei-ledger';

    signatures: updateKaikeiLedger.Signatures;
  };
  apiName: 'updateKaikeiLedger';
  type: 'action';
  unsanitizedApiName: 'update-kaikei-ledger';
  osdkMetadata: typeof $osdkMetadata;
}

export const updateKaikeiLedger: updateKaikeiLedger = {
  apiName: 'updateKaikeiLedger',
  type: 'action',
  unsanitizedApiName: 'update-kaikei-ledger',
  osdkMetadata: $osdkMetadata,
};
