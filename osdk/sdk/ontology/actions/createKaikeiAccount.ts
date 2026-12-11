import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createKaikeiAccount {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    accountId: {
      displayName: 'AccountId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    active: {
      displayName: 'Active';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    category: {
      displayName: 'Category';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    code: {
      displayName: 'Code';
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
    nameJa: {
      displayName: 'NameJa';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    normalSide: {
      displayName: 'NormalSide';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    taxCategory: {
      displayName: 'TaxCategory';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Register an account in the chart of accounts. category is a kaikei.core class; normalSide must equal kaikei.core/normal-sign for it.
   */
  export interface Params {
    readonly accountId?: ActionParam.PrimitiveType<'string'> | null;

    readonly active?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly category: ActionParam.PrimitiveType<'string'>;

    readonly code?: ActionParam.PrimitiveType<'string'> | null;

    readonly ledgerId?: ActionParam.PrimitiveType<'string'> | null;

    readonly nameJa?: ActionParam.PrimitiveType<'string'> | null;

    readonly normalSide: ActionParam.PrimitiveType<'string'>;

    readonly taxCategory?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Register an account in the chart of accounts. category is a kaikei.core class; normalSide must equal kaikei.core/normal-sign for it.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: createKaikeiAccount.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createKaikeiAccount.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Register an account in the chart of accounts. category is a kaikei.core class; normalSide must equal kaikei.core/normal-sign for it.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [accountId]
 * @param {ActionParam.PrimitiveType<"boolean">} [active]
 * @param {ActionParam.PrimitiveType<"string">} category
 * @param {ActionParam.PrimitiveType<"string">} [code]
 * @param {ActionParam.PrimitiveType<"string">} [ledgerId]
 * @param {ActionParam.PrimitiveType<"string">} [nameJa]
 * @param {ActionParam.PrimitiveType<"string">} normalSide
 * @param {ActionParam.PrimitiveType<"string">} [taxCategory]
 */
export interface createKaikeiAccount extends ActionDefinition<createKaikeiAccount.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createKaikeiAccount';
    description: 'Register an account in the chart of accounts. category is a kaikei.core class; normalSide must equal kaikei.core/normal-sign for it.';
    displayName: 'Create Kaikei Account';
    modifiedEntities: {
      KaikeiAccount: {
        created: true;
        modified: false;
      };
    };
    parameters: createKaikeiAccount.ParamsDefinition;
    rid: 'ri.action.create-kaikei-account';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-kaikei-account';

    signatures: createKaikeiAccount.Signatures;
  };
  apiName: 'createKaikeiAccount';
  type: 'action';
  unsanitizedApiName: 'create-kaikei-account';
  osdkMetadata: typeof $osdkMetadata;
}

export const createKaikeiAccount: createKaikeiAccount = {
  apiName: 'createKaikeiAccount',
  type: 'action',
  unsanitizedApiName: 'create-kaikei-account',
  osdkMetadata: $osdkMetadata,
};
