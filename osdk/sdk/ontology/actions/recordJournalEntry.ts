import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordJournalEntry {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    amountMinor: {
      displayName: 'AmountMinor';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    createdById: {
      displayName: 'CreatedById';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    createdByKind: {
      displayName: 'CreatedByKind';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    creditAccountId: {
      displayName: 'CreditAccountId';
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
    debitAccountId: {
      displayName: 'DebitAccountId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    description: {
      displayName: 'Description';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    entryDate: {
      displayName: 'EntryDate';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    entryId: {
      displayName: 'EntryId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    evidenceIdsJson: {
      displayName: 'EvidenceIdsJson';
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
    ledgerId: {
      displayName: 'LedgerId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    reversalOfEntryId: {
      displayName: 'ReversalOfEntryId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    reversedByEntryId: {
      displayName: 'ReversedByEntryId';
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
    taxRateBps: {
      displayName: 'TaxRateBps';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
  };

  /**
   * Append a new posted or reversing journal entry.
   */
  export interface Params {
    readonly amountMinor?: ActionParam.PrimitiveType<'integer'> | null;

    readonly createdAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly createdById?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdByKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly creditAccountId?: ActionParam.PrimitiveType<'string'> | null;

    readonly currency?: ActionParam.PrimitiveType<'string'> | null;

    readonly debitAccountId?: ActionParam.PrimitiveType<'string'> | null;

    readonly description?: ActionParam.PrimitiveType<'string'> | null;

    readonly entryDate?: ActionParam.PrimitiveType<'string'> | null;

    readonly entryId?: ActionParam.PrimitiveType<'string'> | null;

    readonly evidenceIdsJson?: ActionParam.PrimitiveType<'string'> | null;

    readonly fiscalYear?: ActionParam.PrimitiveType<'integer'> | null;

    readonly ledgerId?: ActionParam.PrimitiveType<'string'> | null;

    readonly reversalOfEntryId?: ActionParam.PrimitiveType<'string'> | null;

    readonly reversedByEntryId?: ActionParam.PrimitiveType<'string'> | null;

    readonly status?: ActionParam.PrimitiveType<'string'> | null;

    readonly taxRateBps?: ActionParam.PrimitiveType<'integer'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Append a new posted or reversing journal entry.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordJournalEntry.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordJournalEntry.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Append a new posted or reversing journal entry.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"integer">} [amountMinor]
 * @param {ActionParam.PrimitiveType<"timestamp">} [createdAt]
 * @param {ActionParam.PrimitiveType<"string">} [createdById]
 * @param {ActionParam.PrimitiveType<"string">} [createdByKind]
 * @param {ActionParam.PrimitiveType<"string">} [creditAccountId]
 * @param {ActionParam.PrimitiveType<"string">} [currency]
 * @param {ActionParam.PrimitiveType<"string">} [debitAccountId]
 * @param {ActionParam.PrimitiveType<"string">} [description]
 * @param {ActionParam.PrimitiveType<"string">} [entryDate]
 * @param {ActionParam.PrimitiveType<"string">} [entryId]
 * @param {ActionParam.PrimitiveType<"string">} [evidenceIdsJson]
 * @param {ActionParam.PrimitiveType<"integer">} [fiscalYear]
 * @param {ActionParam.PrimitiveType<"string">} [ledgerId]
 * @param {ActionParam.PrimitiveType<"string">} [reversalOfEntryId]
 * @param {ActionParam.PrimitiveType<"string">} [reversedByEntryId]
 * @param {ActionParam.PrimitiveType<"string">} [status]
 * @param {ActionParam.PrimitiveType<"integer">} [taxRateBps]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 */
export interface recordJournalEntry extends ActionDefinition<recordJournalEntry.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordJournalEntry';
    description: 'Append a new posted or reversing journal entry.';
    displayName: 'Record Journal Entry';
    modifiedEntities: {
      KaikeiJournalEntry: {
        created: true;
        modified: false;
      };
    };
    parameters: recordJournalEntry.ParamsDefinition;
    rid: 'ri.action.record-journal-entry';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-journal-entry';

    signatures: recordJournalEntry.Signatures;
  };
  apiName: 'recordJournalEntry';
  type: 'action';
  unsanitizedApiName: 'record-journal-entry';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordJournalEntry: recordJournalEntry = {
  apiName: 'recordJournalEntry',
  type: 'action',
  unsanitizedApiName: 'record-journal-entry',
  osdkMetadata: $osdkMetadata,
};
