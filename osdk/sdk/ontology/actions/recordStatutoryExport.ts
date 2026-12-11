import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordStatutoryExport {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    entryCount: {
      displayName: 'EntryCount';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    exportedAt: {
      displayName: 'ExportedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    exportedByKind: {
      displayName: 'ExportedByKind';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    exportId: {
      displayName: 'ExportId';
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
    format: {
      displayName: 'Format';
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
    sha256: {
      displayName: 'Sha256';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    unmaskedStatutoryFields: {
      displayName: 'UnmaskedStatutoryFields';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
  };

  /**
   * Record an unmasked statutory ledger/tax export receipt (AWAI-4171 ZB6-036).
   */
  export interface Params {
    readonly entryCount?: ActionParam.PrimitiveType<'integer'> | null;

    readonly exportedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly exportedByKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly exportId?: ActionParam.PrimitiveType<'string'> | null;

    readonly fiscalYear?: ActionParam.PrimitiveType<'integer'> | null;

    readonly format?: ActionParam.PrimitiveType<'string'> | null;

    readonly ledgerId?: ActionParam.PrimitiveType<'string'> | null;

    readonly sha256?: ActionParam.PrimitiveType<'string'> | null;

    readonly unmaskedStatutoryFields?: ActionParam.PrimitiveType<'boolean'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record an unmasked statutory ledger/tax export receipt (AWAI-4171 ZB6-036).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordStatutoryExport.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordStatutoryExport.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record an unmasked statutory ledger/tax export receipt (AWAI-4171 ZB6-036).
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"integer">} [entryCount]
 * @param {ActionParam.PrimitiveType<"timestamp">} [exportedAt]
 * @param {ActionParam.PrimitiveType<"string">} [exportedByKind]
 * @param {ActionParam.PrimitiveType<"string">} [exportId]
 * @param {ActionParam.PrimitiveType<"integer">} [fiscalYear]
 * @param {ActionParam.PrimitiveType<"string">} [format]
 * @param {ActionParam.PrimitiveType<"string">} [ledgerId]
 * @param {ActionParam.PrimitiveType<"string">} [sha256]
 * @param {ActionParam.PrimitiveType<"boolean">} [unmaskedStatutoryFields]
 */
export interface recordStatutoryExport extends ActionDefinition<recordStatutoryExport.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordStatutoryExport';
    description: 'Record an unmasked statutory ledger/tax export receipt (AWAI-4171 ZB6-036).';
    displayName: 'Record Statutory Export';
    modifiedEntities: {
      KaikeiStatutoryExport: {
        created: true;
        modified: false;
      };
    };
    parameters: recordStatutoryExport.ParamsDefinition;
    rid: 'ri.action.record-statutory-export';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-statutory-export';

    signatures: recordStatutoryExport.Signatures;
  };
  apiName: 'recordStatutoryExport';
  type: 'action';
  unsanitizedApiName: 'record-statutory-export';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordStatutoryExport: recordStatutoryExport = {
  apiName: 'recordStatutoryExport',
  type: 'action',
  unsanitizedApiName: 'record-statutory-export',
  osdkMetadata: $osdkMetadata,
};
