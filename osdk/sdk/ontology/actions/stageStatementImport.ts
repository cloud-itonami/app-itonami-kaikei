import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace stageStatementImport {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    importedAt: {
      displayName: 'ImportedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    importId: {
      displayName: 'ImportId';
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
    reconciledCount: {
      displayName: 'ReconciledCount';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    rowCount: {
      displayName: 'RowCount';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    sha256: {
      displayName: 'Sha256';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    sourceKind: {
      displayName: 'SourceKind';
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
  };

  /**
   * Record a read-only statement import batch and SHA-256 digest.
   */
  export interface Params {
    readonly importedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly importId?: ActionParam.PrimitiveType<'string'> | null;

    readonly ledgerId?: ActionParam.PrimitiveType<'string'> | null;

    readonly reconciledCount?: ActionParam.PrimitiveType<'integer'> | null;

    readonly rowCount?: ActionParam.PrimitiveType<'integer'> | null;

    readonly sha256?: ActionParam.PrimitiveType<'string'> | null;

    readonly sourceKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly status?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record a read-only statement import batch and SHA-256 digest.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: stageStatementImport.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<stageStatementImport.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record a read-only statement import batch and SHA-256 digest.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"timestamp">} [importedAt]
 * @param {ActionParam.PrimitiveType<"string">} [importId]
 * @param {ActionParam.PrimitiveType<"string">} [ledgerId]
 * @param {ActionParam.PrimitiveType<"integer">} [reconciledCount]
 * @param {ActionParam.PrimitiveType<"integer">} [rowCount]
 * @param {ActionParam.PrimitiveType<"string">} [sha256]
 * @param {ActionParam.PrimitiveType<"string">} [sourceKind]
 * @param {ActionParam.PrimitiveType<"string">} [status]
 */
export interface stageStatementImport extends ActionDefinition<stageStatementImport.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'stageStatementImport';
    description: 'Record a read-only statement import batch and SHA-256 digest.';
    displayName: 'Stage Statement Import';
    modifiedEntities: {
      KaikeiStatementImport: {
        created: true;
        modified: false;
      };
    };
    parameters: stageStatementImport.ParamsDefinition;
    rid: 'ri.action.stage-statement-import';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'stage-statement-import';

    signatures: stageStatementImport.Signatures;
  };
  apiName: 'stageStatementImport';
  type: 'action';
  unsanitizedApiName: 'stage-statement-import';
  osdkMetadata: typeof $osdkMetadata;
}

export const stageStatementImport: stageStatementImport = {
  apiName: 'stageStatementImport',
  type: 'action',
  unsanitizedApiName: 'stage-statement-import',
  osdkMetadata: $osdkMetadata,
};
