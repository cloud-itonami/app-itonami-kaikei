import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { KaikeiLedger } from './KaikeiLedger.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace KaikeiTaxFilingDraft {
  export type PropertyKeys =
    | 'approvedByHumanId'
    | 'autoSubmitProhibited'
    | 'deductionsMinor'
    | 'estimatedTaxMinor'
    | 'filingId'
    | 'fiscalYear'
    | 'grossIncomeMinor'
    | 'ledgerId'
    | 'manualChecklistCompleted'
    | 'preparedById'
    | 'preparedByKind'
    | 'status'
    | 'taxType'
    | 'updatedAt';

  export interface Links {
    readonly ledger: $SingleLinkAccessor<KaikeiLedger>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'ApprovedByHumanId'
     */
    readonly approvedByHumanId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'AutoSubmitProhibited'
     */
    readonly autoSubmitProhibited: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DeductionsMinor'
     */
    readonly deductionsMinor: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EstimatedTaxMinor'
     */
    readonly estimatedTaxMinor: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FilingId'
     */
    readonly filingId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'FiscalYear'
     */
    readonly fiscalYear: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GrossIncomeMinor'
     */
    readonly grossIncomeMinor: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LedgerId'
     */
    readonly ledgerId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ManualChecklistCompleted'
     */
    readonly manualChecklistCompleted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PreparedById'
     */
    readonly preparedById: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PreparedByKind'
     */
    readonly preparedByKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Status'
     */
    readonly status: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TaxType'
     */
    readonly taxType: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<KaikeiTaxFilingDraft, KaikeiTaxFilingDraft.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiTaxFilingDraft.Props = keyof KaikeiTaxFilingDraft.Props,
  > = $Osdk.Instance<KaikeiTaxFilingDraft, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KaikeiTaxFilingDraft.Props = keyof KaikeiTaxFilingDraft.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface KaikeiTaxFilingDraft extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'KaikeiTaxFilingDraft';
  primaryKeyApiName: 'filingId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: KaikeiTaxFilingDraft.ObjectSet;
    props: KaikeiTaxFilingDraft.Props;
    linksType: KaikeiTaxFilingDraft.Links;
    strictProps: KaikeiTaxFilingDraft.StrictProps;
    requiredProps: 'filingId';
    apiName: 'KaikeiTaxFilingDraft';
    description: undefined;
    displayName: 'Kaikei Tax Filing Draft';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      ledger: $ObjectMetadata.Link<KaikeiLedger, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'filingId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'ApprovedByHumanId'
       */
      approvedByHumanId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'AutoSubmitProhibited'
       */
      autoSubmitProhibited: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DeductionsMinor'
       */
      deductionsMinor: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EstimatedTaxMinor'
       */
      estimatedTaxMinor: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FilingId'
       */
      filingId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FiscalYear'
       */
      fiscalYear: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GrossIncomeMinor'
       */
      grossIncomeMinor: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LedgerId'
       */
      ledgerId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ManualChecklistCompleted'
       */
      manualChecklistCompleted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PreparedById'
       */
      preparedById: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PreparedByKind'
       */
      preparedByKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Status'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TaxType'
       */
      taxType: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.KaikeiTaxFilingDraft';
    status: 'ACTIVE';
    titleProperty: 'taxType';
    type: 'object';
    visibility: undefined;
  };
}

export const KaikeiTaxFilingDraft = {
  type: 'object',
  apiName: 'KaikeiTaxFilingDraft',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'filingId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.KaikeiTaxFilingDraft',
  },
} satisfies KaikeiTaxFilingDraft & { internalDoNotUseMetadata: { rid: string } } as KaikeiTaxFilingDraft;
