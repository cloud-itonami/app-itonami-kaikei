import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordKaikeiInvoice {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    counterpartyName: {
      displayName: 'CounterpartyName';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    direction: {
      displayName: 'Direction';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    dueDate: {
      displayName: 'DueDate';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    invoiceId: {
      displayName: 'InvoiceId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    journalEntryId: {
      displayName: 'JournalEntryId';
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
    qualifiedInvoiceValid: {
      displayName: 'QualifiedInvoiceValid';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    registrationNumber: {
      displayName: 'RegistrationNumber';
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
    subtotalMinor: {
      displayName: 'SubtotalMinor';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    taxMinor: {
      displayName: 'TaxMinor';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    totalMinor: {
      displayName: 'TotalMinor';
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
   * Record an invoice and offline qualified-invoice registration verification result.
   */
  export interface Params {
    readonly counterpartyName?: ActionParam.PrimitiveType<'string'> | null;

    readonly direction?: ActionParam.PrimitiveType<'string'> | null;

    readonly dueDate?: ActionParam.PrimitiveType<'string'> | null;

    readonly invoiceId?: ActionParam.PrimitiveType<'string'> | null;

    readonly journalEntryId?: ActionParam.PrimitiveType<'string'> | null;

    readonly ledgerId?: ActionParam.PrimitiveType<'string'> | null;

    readonly qualifiedInvoiceValid?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly registrationNumber?: ActionParam.PrimitiveType<'string'> | null;

    readonly status?: ActionParam.PrimitiveType<'string'> | null;

    readonly subtotalMinor?: ActionParam.PrimitiveType<'integer'> | null;

    readonly taxMinor?: ActionParam.PrimitiveType<'integer'> | null;

    readonly totalMinor?: ActionParam.PrimitiveType<'integer'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record an invoice and offline qualified-invoice registration verification result.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordKaikeiInvoice.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordKaikeiInvoice.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record an invoice and offline qualified-invoice registration verification result.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [counterpartyName]
 * @param {ActionParam.PrimitiveType<"string">} [direction]
 * @param {ActionParam.PrimitiveType<"string">} [dueDate]
 * @param {ActionParam.PrimitiveType<"string">} [invoiceId]
 * @param {ActionParam.PrimitiveType<"string">} [journalEntryId]
 * @param {ActionParam.PrimitiveType<"string">} [ledgerId]
 * @param {ActionParam.PrimitiveType<"boolean">} [qualifiedInvoiceValid]
 * @param {ActionParam.PrimitiveType<"string">} [registrationNumber]
 * @param {ActionParam.PrimitiveType<"string">} [status]
 * @param {ActionParam.PrimitiveType<"integer">} [subtotalMinor]
 * @param {ActionParam.PrimitiveType<"integer">} [taxMinor]
 * @param {ActionParam.PrimitiveType<"integer">} [totalMinor]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 */
export interface recordKaikeiInvoice extends ActionDefinition<recordKaikeiInvoice.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordKaikeiInvoice';
    description: 'Record an invoice and offline qualified-invoice registration verification result.';
    displayName: 'Record Kaikei Invoice';
    modifiedEntities: {
      KaikeiInvoice: {
        created: true;
        modified: false;
      };
    };
    parameters: recordKaikeiInvoice.ParamsDefinition;
    rid: 'ri.action.record-kaikei-invoice';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-kaikei-invoice';

    signatures: recordKaikeiInvoice.Signatures;
  };
  apiName: 'recordKaikeiInvoice';
  type: 'action';
  unsanitizedApiName: 'record-kaikei-invoice';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordKaikeiInvoice: recordKaikeiInvoice = {
  apiName: 'recordKaikeiInvoice',
  type: 'action',
  unsanitizedApiName: 'record-kaikei-invoice',
  osdkMetadata: $osdkMetadata,
};
