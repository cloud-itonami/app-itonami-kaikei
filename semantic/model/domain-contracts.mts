/**
 * Pure, browser-safe domain operation contracts shared by osdk/domain-engine.mts
 * and semantic/session.mts.
 *
 * Labels, descriptions, target objects, parameter orderings, data types,
 * required flags, and allowed-value options are NEVER hand-copied here; they
 * are derived programmatically from the compiled Maker Ontology IR
 * (osdk/ontology.json, generated deterministically from osdk/ontology.mts).
 */

export const KAIKEI_ONTOLOGY_API_NAME = "itonami-kaikei" as const;

export const KAIKEI_SCREEN_IDS = [
  "kaikei.ledger",
  "kaikei.journal",
  "kaikei.evidence",
  "kaikei.tax",
  "kaikei.audit",
] as const;

export type KaikeiScreenId = (typeof KAIKEI_SCREEN_IDS)[number];
export type ConfirmMode = "none" | "card" | "card+reauth";
export type ActorKind = "human" | "agent";
export type ScreenStatus = "loading" | "ready" | "empty" | "error";

export interface KaikeiActor {
  kind: ActorKind;
  id: string;
}

export const KAIKEI_SCREEN_LABELS: Record<KaikeiScreenId, string> = {
  "kaikei.ledger": "帳簿・勘定科目",
  "kaikei.journal": "仕訳・反対仕訳",
  "kaikei.evidence": "証憑・請求書・明細",
  "kaikei.tax": "税務・法定出力",
  "kaikei.audit": "承認・監査",
};

export interface ActionPolicy {
  readonly op: string;
  readonly screenId: KaikeiScreenId;
  readonly confirmMode: ConfirmMode;
  readonly requiresHumanApproval: boolean;
  readonly disclosure: string;
}

/**
 * Domain policy bindings for each ontology action API name in osdk/ontology.mts.
 * Only domain-engine policy (op name, screen ownership, confirmation/approval mode,
 * honest disclosure) lives here; all action metadata & parameter schemas come from
 * the compiled ontology IR.
 */
export const KAIKEI_ACTION_POLICIES = {
  "create-kaikei-ledger": {
    op: "kaikei.ledger.create",
    screenId: "kaikei.ledger",
    confirmMode: "none",
    requiresHumanApproval: false,
    disclosure: "",
  },
  "update-kaikei-ledger": {
    op: "kaikei.ledger.reset",
    screenId: "kaikei.ledger",
    confirmMode: "card+reauth",
    requiresHumanApproval: true,
    disclosure: "帳簿の作業状態をリセットします。監査記録・税務下書き・証憑原本メタデータは保持されます（AWAI-4151）。",
  },
  "create-kaikei-account": {
    op: "kaikei.account.create",
    screenId: "kaikei.ledger",
    confirmMode: "none",
    requiresHumanApproval: false,
    disclosure: "",
  },
  "record-journal-entry": {
    op: "kaikei.journal.post",
    screenId: "kaikei.journal",
    confirmMode: "none",
    requiresHumanApproval: false,
    disclosure: "",
  },
  "mark-journal-entry-reversed": {
    op: "kaikei.journal.reverse",
    screenId: "kaikei.journal",
    confirmMode: "card",
    requiresHumanApproval: true,
    disclosure: "元仕訳は削除せず、反対仕訳を追記し双方を関連付けます（AWAI-4171）。",
  },
  "register-evidence-document": {
    op: "kaikei.evidence.register",
    screenId: "kaikei.evidence",
    confirmMode: "none",
    requiresHumanApproval: false,
    disclosure: "",
  },
  "stage-statement-import": {
    op: "kaikei.statement.import",
    screenId: "kaikei.evidence",
    confirmMode: "none",
    requiresHumanApproval: false,
    disclosure: "",
  },
  "record-kaikei-invoice": {
    op: "kaikei.invoice.record",
    screenId: "kaikei.evidence",
    confirmMode: "none",
    requiresHumanApproval: false,
    disclosure: "",
  },
  "create-tax-filing-draft": {
    op: "kaikei.tax.draft.create",
    screenId: "kaikei.tax",
    confirmMode: "none",
    requiresHumanApproval: false,
    disclosure: "",
  },
  "update-tax-filing-draft": {
    op: "kaikei.tax.approve-manual-submit",
    screenId: "kaikei.tax",
    confirmMode: "card",
    requiresHumanApproval: true,
    disclosure: "本人の手動提出チェックリスト完了を承認します。自動提出・代理署名は禁止されています（AWAI-4076）。",
  },
  "request-kaikei-approval": {
    op: "kaikei.approval.request",
    screenId: "kaikei.audit",
    confirmMode: "none",
    requiresHumanApproval: false,
    disclosure: "",
  },
  "decide-kaikei-approval": {
    op: "kaikei.approval.decide",
    screenId: "kaikei.audit",
    confirmMode: "card",
    requiresHumanApproval: true,
    disclosure: "承認カードに対する人手での承認または却下を記録します。",
  },
  "record-kaikei-audit": {
    op: "kaikei.audit.record",
    screenId: "kaikei.audit",
    confirmMode: "none",
    requiresHumanApproval: false,
    disclosure: "",
  },
  "record-statutory-export": {
    op: "kaikei.export.statutory",
    screenId: "kaikei.tax",
    confirmMode: "none",
    requiresHumanApproval: false,
    disclosure: "",
  },
} as const satisfies Record<string, ActionPolicy>;

export type KaikeiActionApiName = keyof typeof KAIKEI_ACTION_POLICIES;
export type KaikeiOperationName = (typeof KAIKEI_ACTION_POLICIES)[KaikeiActionApiName]["op"];

export interface ForbiddenOperationContract {
  readonly op: string;
  readonly screenId: KaikeiScreenId;
  readonly targetObjectApiName: string;
  readonly label: string;
  readonly disabledReason: string;
}

export const KAIKEI_FORBIDDEN_OPS: readonly ForbiddenOperationContract[] = [
  {
    op: "kaikei.journal.delete",
    screenId: "kaikei.journal",
    targetObjectApiName: "KaikeiJournalEntry",
    label: "Delete Posted Journal Entry",
    disabledReason: "AWAI-4171 (ZB6-033/035): 確定仕訳の無痕跡削除は禁止（反対仕訳のみ許可）",
  },
];

export type ParameterDataType = "string" | "integer" | "boolean" | "timestamp" | "objectReference";

export interface ParameterOption {
  readonly value: string;
  readonly label: string;
}

export interface ParameterContract {
  readonly name: string;
  readonly sdkName: string;
  readonly label: string;
  readonly dataType: ParameterDataType;
  readonly required: boolean;
  readonly ontologyRequired: boolean;
  readonly isPrimaryKey: boolean;
  readonly maxLength: number | null;
  readonly options: readonly ParameterOption[];
}

export interface OperationContract {
  readonly op: string;
  readonly actionApiName: string;
  readonly screenId: KaikeiScreenId;
  readonly targetObjectApiName: string;
  readonly primaryKeyProperty: string;
  readonly ruleType: "create" | "modify";
  readonly label: string;
  readonly description: string;
  readonly confirmMode: ConfirmMode;
  readonly requiresHumanApproval: boolean;
  readonly disclosure: string;
  readonly parameters: readonly ParameterContract[];
}

interface MakerIrParameterType {
  type: string;
  objectReference?: { objectTypeId: string };
}

interface MakerIrLabelledValue {
  label: string;
  value: { type: string; string?: string };
}

interface MakerIrValidation {
  required?: { type: string };
  allowedValues?: {
    type: string;
    oneOf?: { oneOf?: { labelledValues?: MakerIrLabelledValue[] } };
    text?: { type?: string; text?: { maxLength?: number | null } };
  };
}

interface MakerIrActionEntry {
  actionType: {
    metadata: {
      apiName: string;
      displayMetadata?: { displayName?: string; description?: string };
      parameterOrdering: string[];
      parameters: Record<
        string,
        {
          id?: string;
          type: MakerIrParameterType;
          displayMetadata?: { displayName?: string; description?: string };
        }
      >;
    };
    actionTypeLogic: {
      logic: {
        rules: Array<{
          type: string;
          addObjectRule?: { objectTypeId: string };
          modifyObjectRule?: { objectToModify: string };
        }>;
      };
      validation: {
        parameterValidations: Record<string, { defaultValidation?: { validation?: MakerIrValidation } }>;
      };
    };
  };
}

interface MakerIrObjectEntry {
  objectType: {
    apiName?: string;
    primaryKeys?: string[];
    propertyTypes?: Record<string, unknown>;
  };
}

export interface CompiledOntologyIr {
  ontology: {
    objectTypes: Record<string, MakerIrObjectEntry>;
    actionTypes: Record<string, MakerIrActionEntry>;
  };
}

function normalizeDataType(rawType: string): ParameterDataType {
  if (
    rawType === "string" ||
    rawType === "integer" ||
    rawType === "boolean" ||
    rawType === "timestamp" ||
    rawType === "objectReference"
  ) {
    return rawType;
  }
  return "string";
}

/**
 * Derive operation contracts directly from the compiled Maker Ontology IR
 * (osdk/ontology.json ← osdk/ontology.mts) combined with domain-engine policies.
 */
export function deriveOntologyOperations(ir: CompiledOntologyIr): Record<string, OperationContract> {
  const actionEntries = ir.ontology.actionTypes;
  const objectEntries = ir.ontology.objectTypes;

  for (const policyActionName of Object.keys(KAIKEI_ACTION_POLICIES)) {
    if (!Object.hasOwn(actionEntries, policyActionName)) {
      throw new Error(`Policy references unknown ontology action: ${policyActionName}`);
    }
  }

  const derived: Record<string, OperationContract> = {};

  for (const entry of Object.values(actionEntries)) {
    const { metadata, actionTypeLogic } = entry.actionType;
    const actionApiName = metadata.apiName;
    const rule = actionTypeLogic.logic.rules[0];
    const isModify = rule?.type === "modifyObjectRule";
    const targetObjectApiName =
      rule?.type === "addObjectRule"
        ? rule.addObjectRule?.objectTypeId
        : isModify
          ? metadata.parameters[rule.modifyObjectRule?.objectToModify ?? ""]?.type.objectReference?.objectTypeId
          : undefined;
    if (!targetObjectApiName) {
      throw new Error(`Missing target object type for ontology action ${actionApiName}`);
    }

    const objectDef = objectEntries[targetObjectApiName]?.objectType;
    const primaryKeyProperty =
      objectDef?.primaryKeys?.[0] ?? Object.keys(objectDef?.propertyTypes ?? {})[0] ?? "id";

    const policy: ActionPolicy = Object.hasOwn(KAIKEI_ACTION_POLICIES, actionApiName)
      ? KAIKEI_ACTION_POLICIES[actionApiName as KaikeiActionApiName]
      : {
          op: `kaikei.action.${actionApiName}`,
          screenId: "kaikei.ledger",
          confirmMode: "none",
          requiresHumanApproval: false,
          disclosure: "",
        };

    const parameters: ParameterContract[] = metadata.parameterOrdering.map((paramName) => {
      const param = metadata.parameters[paramName];
      const validation = actionTypeLogic.validation.parameterValidations[paramName]?.defaultValidation?.validation;
      const reqType = validation?.required?.type;
      const dataType = normalizeDataType(param.type.type);
      const ontologyRequired = reqType === "required" || reqType === "notNull" || dataType === "objectReference";
      const isPrimaryKey = !isModify && paramName === primaryKeyProperty;

      const allowed = validation?.allowedValues;
      const options: ParameterOption[] =
        allowed?.type === "oneOf" && Array.isArray(allowed.oneOf?.oneOf?.labelledValues)
          ? allowed.oneOf.oneOf.labelledValues.map(({ label, value }) => ({
              label,
              value: String(value.string ?? ""),
            }))
          : [];
      const maxLength =
        allowed?.type === "text" && allowed.text?.type === "text"
          ? (allowed.text.text?.maxLength ?? null)
          : null;

      return {
        name: paramName,
        sdkName: paramName,
        label: param.displayMetadata?.displayName ?? paramName,
        dataType,
        required: ontologyRequired || isPrimaryKey,
        ontologyRequired,
        isPrimaryKey,
        maxLength,
        options,
      };
    });

    derived[policy.op] = {
      op: policy.op,
      actionApiName,
      screenId: policy.screenId,
      targetObjectApiName,
      primaryKeyProperty,
      ruleType: isModify ? "modify" : "create",
      label: metadata.displayMetadata?.displayName ?? actionApiName,
      description: metadata.displayMetadata?.description ?? "",
      confirmMode: policy.confirmMode,
      requiresHumanApproval: policy.requiresHumanApproval,
      disclosure: policy.disclosure,
      parameters,
    };
  }

  return derived;
}
