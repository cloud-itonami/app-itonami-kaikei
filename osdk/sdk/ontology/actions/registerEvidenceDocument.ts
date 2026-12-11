import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace registerEvidenceDocument {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    byteLength: {
      displayName: 'ByteLength';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    docKind: {
      displayName: 'DocKind';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    evidenceId: {
      displayName: 'EvidenceId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    fileName: {
      displayName: 'FileName';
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
    invoiceMatchStatus: {
      displayName: 'InvoiceMatchStatus';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    issuerRegistrationNo: {
      displayName: 'IssuerRegistrationNo';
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
    recordedAt: {
      displayName: 'RecordedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    retainedOnLedgerReset: {
      displayName: 'RetainedOnLedgerReset';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    sha256: {
      displayName: 'Sha256';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    storageState: {
      displayName: 'StorageState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Record receipt/invoice evidence metadata and SHA-256 digest retained across ledger resets (AWAI-4151).
   */
  export interface Params {
    readonly byteLength?: ActionParam.PrimitiveType<'integer'> | null;

    readonly docKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly evidenceId?: ActionParam.PrimitiveType<'string'> | null;

    readonly fileName?: ActionParam.PrimitiveType<'string'> | null;

    readonly fiscalYear?: ActionParam.PrimitiveType<'integer'> | null;

    readonly invoiceMatchStatus?: ActionParam.PrimitiveType<'string'> | null;

    readonly issuerRegistrationNo?: ActionParam.PrimitiveType<'string'> | null;

    readonly ledgerId?: ActionParam.PrimitiveType<'string'> | null;

    readonly recordedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly retainedOnLedgerReset?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly sha256?: ActionParam.PrimitiveType<'string'> | null;

    readonly storageState?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record receipt/invoice evidence metadata and SHA-256 digest retained across ledger resets (AWAI-4151).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: registerEvidenceDocument.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<registerEvidenceDocument.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record receipt/invoice evidence metadata and SHA-256 digest retained across ledger resets (AWAI-4151).
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"integer">} [byteLength]
 * @param {ActionParam.PrimitiveType<"string">} [docKind]
 * @param {ActionParam.PrimitiveType<"string">} [evidenceId]
 * @param {ActionParam.PrimitiveType<"string">} [fileName]
 * @param {ActionParam.PrimitiveType<"integer">} [fiscalYear]
 * @param {ActionParam.PrimitiveType<"string">} [invoiceMatchStatus]
 * @param {ActionParam.PrimitiveType<"string">} [issuerRegistrationNo]
 * @param {ActionParam.PrimitiveType<"string">} [ledgerId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [recordedAt]
 * @param {ActionParam.PrimitiveType<"boolean">} [retainedOnLedgerReset]
 * @param {ActionParam.PrimitiveType<"string">} [sha256]
 * @param {ActionParam.PrimitiveType<"string">} [storageState]
 */
export interface registerEvidenceDocument extends ActionDefinition<registerEvidenceDocument.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'registerEvidenceDocument';
    description: 'Record receipt/invoice evidence metadata and SHA-256 digest retained across ledger resets (AWAI-4151).';
    displayName: 'Register Evidence Document';
    modifiedEntities: {
      KaikeiEvidenceDocument: {
        created: true;
        modified: false;
      };
    };
    parameters: registerEvidenceDocument.ParamsDefinition;
    rid: 'ri.action.register-evidence-document';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'register-evidence-document';

    signatures: registerEvidenceDocument.Signatures;
  };
  apiName: 'registerEvidenceDocument';
  type: 'action';
  unsanitizedApiName: 'register-evidence-document';
  osdkMetadata: typeof $osdkMetadata;
}

export const registerEvidenceDocument: registerEvidenceDocument = {
  apiName: 'registerEvidenceDocument',
  type: 'action',
  unsanitizedApiName: 'register-evidence-document',
  osdkMetadata: $osdkMetadata,
};
