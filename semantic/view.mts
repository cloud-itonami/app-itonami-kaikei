import {
  KAIKEI_SCREEN_IDS,
  KAIKEI_SCREEN_LABELS,
  forbiddenOperations,
  operations,
  operationsForScreen,
  type AuditRecord,
  type ConfirmationCard,
  type KaikeiProjectionScreenState,
  type KaikeiScreenId,
  type OperationContract,
  type ParameterContract,
} from "./session.mts";

export type ViewNode =
  | { text: string }
  | { tag: string; attrs: Record<string, string>; children: ViewNode[] };

const text = (value: string): ViewNode => ({ text: value });
const element = (tag: string, attrs: Record<string, string>, ...children: ViewNode[]): ViewNode => ({
  tag,
  attrs,
  children,
});
const option = (value: string, label: string): ViewNode => element("option", { value }, text(label));

const PRIMARY_OPTIONAL_PARAMS: Record<string, readonly string[]> = {
  "create-kaikei-ledger": ["fiscalYear", "entityName", "currency"],
  "update-kaikei-ledger": ["status", "entityName"],
  "create-kaikei-account": ["ledgerId", "code", "nameJa", "taxCategory", "active"],
  "record-journal-entry": ["ledgerId", "fiscalYear", "entryDate", "description", "debitAccountId", "creditAccountId", "amountMinor"],
  "mark-journal-entry-reversed": ["reversedByEntryId", "description"],
  "register-evidence-document": ["ledgerId", "fiscalYear", "docKind", "fileName", "sha256", "byteLength", "issuerRegistrationNo"],
  "stage-statement-import": ["ledgerId", "sourceKind", "rowCount"],
  "record-kaikei-invoice": ["ledgerId", "direction", "counterpartyName", "registrationNumber", "totalMinor", "dueDate"],
  "create-tax-filing-draft": ["ledgerId", "fiscalYear", "taxType", "grossIncomeMinor", "deductionsMinor", "estimatedTaxMinor"],
  "update-tax-filing-draft": ["manualChecklistCompleted", "autoSubmitProhibited"],
  "request-kaikei-approval": ["ledgerId", "op", "targetObjectApiName", "targetObjectId", "confirmMode", "honestDisclosure"],
  "decide-kaikei-approval": ["status", "decidedByHumanId"],
  "record-kaikei-audit": ["ledgerId", "op", "targetObjectApiName", "targetObjectId", "outcome", "summary"],
  "record-statutory-export": ["ledgerId", "fiscalYear", "format", "unmaskedStatutoryFields"],
};

function controlId(op: string, paramName: string): string {
  return `kk-sem-${op.replaceAll(".", "-")}-${paramName}`;
}

export function renderParameterField(op: string, parameter: ParameterContract): ViewNode {
  const id = controlId(op, parameter.name);
  const attrs: Record<string, string> = {
    id,
    "data-param": parameter.name,
    "data-type": parameter.dataType,
  };
  if (parameter.required) attrs.required = "";
  if (parameter.maxLength !== null) attrs.maxlength = String(parameter.maxLength);

  let control: ViewNode;
  if (parameter.options.length > 0) {
    control = element(
      "select",
      { ...attrs, class: "kk-semantic-select" },
      option("", "選択してください"),
      ...parameter.options.map((opt) => option(opt.value, opt.label)),
    );
  } else if (parameter.dataType === "boolean") {
    control = element("input", { ...attrs, type: "checkbox", class: "kk-semantic-checkbox" });
  } else if (parameter.dataType === "integer") {
    control = element("input", { ...attrs, type: "number", step: "1", class: "kk-semantic-input" });
  } else {
    control = element("input", { ...attrs, type: "text", class: "kk-semantic-input" });
  }

  return element(
    "div",
    { class: "kk-semantic-field", "data-required": parameter.required ? "true" : "false" },
    element(
      "label",
      { for: id, class: "kk-semantic-label" },
      text(parameter.required ? `${parameter.label} *` : parameter.label),
    ),
    control,
  );
}

function submitButtonLabel(contract: OperationContract): string {
  if (contract.confirmMode === "card+reauth") return `${contract.label}（再認証・承認で確認）`;
  if (contract.confirmMode === "card") return `${contract.label}（承認カードで確認）`;
  return contract.label;
}

export function renderAction(op: string, state?: KaikeiProjectionScreenState): ViewNode {
  const contract = operations[op];
  if (!contract) {
    throw new Error(`Unknown operation contract: ${op}`);
  }
  const disabledEntry = state?.disabledOps.find((entry) => entry.op === op);
  const primaryOptional = new Set(PRIMARY_OPTIONAL_PARAMS[contract.actionApiName] ?? []);
  const primaryParams = contract.parameters.filter(
    (param) => param.required || primaryOptional.size === 0 || primaryOptional.has(param.name),
  );
  const secondaryParams = contract.parameters.filter(
    (param) => !param.required && primaryOptional.size > 0 && !primaryOptional.has(param.name),
  );

  const fieldsetAttrs: Record<string, string> = {
    class: "kk-semantic-action",
    "data-action": contract.op,
    "data-action-api": contract.actionApiName,
    "data-target-object": contract.targetObjectApiName,
    "data-confirm-mode": contract.confirmMode,
  };
  if (disabledEntry) fieldsetAttrs.disabled = "";

  const submitAttrs: Record<string, string> = {
    type: "button",
    class: "dads-button kk-semantic-submit",
    "data-type": "solid-fill",
    "data-size": "sm",
    "data-submit": contract.op,
    "data-confirm-mode": contract.confirmMode,
  };
  const validateAttrs: Record<string, string> = {
    type: "button",
    class: "dads-button kk-semantic-validate",
    "data-type": "outline",
    "data-size": "sm",
    "data-validate": contract.op,
  };
  if (disabledEntry) {
    submitAttrs.disabled = "";
    validateAttrs.disabled = "";
  }

  const children: ViewNode[] = [
    element("legend", {}, text(contract.label)),
    element("p", { class: "kk-semantic-desc" }, text(contract.description)),
  ];

  if (contract.confirmMode !== "none") {
    children.push(
      element(
        "p",
        { class: "kk-semantic-confirm-badge", "data-confirm-badge": contract.confirmMode },
        text(
          contract.confirmMode === "card+reauth"
            ? `人手承認＋再認証が必要 (${contract.confirmMode}): ${contract.disclosure}`
            : `人手承認カードが必要 (${contract.confirmMode}): ${contract.disclosure}`,
        ),
      ),
    );
  }

  children.push(
    element(
      "div",
      { class: "kk-semantic-fields" },
      ...primaryParams.map((param) => renderParameterField(contract.op, param)),
    ),
  );

  if (secondaryParams.length > 0) {
    children.push(
      element(
        "details",
        { class: "kk-semantic-extra" },
        element("summary", {}, text(`その他のオントロジー項目 (${secondaryParams.length})`)),
        element(
          "div",
          { class: "kk-semantic-fields" },
          ...secondaryParams.map((param) => renderParameterField(contract.op, param)),
        ),
      ),
    );
  }

  children.push(
    element(
      "div",
      { class: "kk-actions kk-semantic-buttons" },
      element("button", validateAttrs, text("検証のみ (Dry-run)")),
      element("button", submitAttrs, text(submitButtonLabel(contract))),
    ),
    element(
      "p",
      {
        class: "kk-semantic-muted",
        "data-disabled-reason": "",
        ...(disabledEntry ? {} : { hidden: "" }),
      },
      text(disabledEntry?.disabledReason ?? ""),
    ),
  );

  return element("fieldset", fieldsetAttrs, ...children);
}

export function renderForbiddenOperations(screenId: KaikeiScreenId): ViewNode[] {
  return forbiddenOperations
    .filter((entry) => entry.screenId === screenId)
    .map((entry) =>
      element(
        "fieldset",
        {
          class: "kk-semantic-action kk-semantic-action--forbidden",
          "data-action": entry.op,
          "data-target-object": entry.targetObjectApiName,
          "data-forbidden": "true",
          disabled: "",
        },
        element("legend", {}, text(entry.label)),
        element(
          "button",
          {
            type: "button",
            class: "dads-button",
            "data-type": "outline",
            "data-size": "sm",
            "data-submit": entry.op,
            disabled: "",
          },
          text(entry.label),
        ),
        element("p", { class: "kk-semantic-muted", "data-disabled-reason": "" }, text(entry.disabledReason)),
      ),
    );
}

export function renderScreenObjects(state: KaikeiProjectionScreenState): ViewNode {
  const { data } = state;
  const sections: ViewNode[] = [];

  if (data.ledgers.length > 0) {
    sections.push(
      element(
        "div",
        { class: "kk-semantic-list-group" },
        element("h3", { class: "kk-h3" }, text(`KaikeiLedger (${data.ledgers.length})`)),
        element(
          "ul",
          { class: "kk-semantic-list", "data-object-list": "KaikeiLedger" },
          ...data.ledgers.map((ledger) =>
            element(
              "li",
              {},
              element("strong", {}, text(ledger.entityName)),
              text(` (${ledger.ledgerId} · FY${ledger.fiscalYear} · ${ledger.currency} · ${ledger.status})`),
            ),
          ),
        ),
      ),
    );
  }

  if (data.accounts.length > 0) {
    sections.push(
      element(
        "div",
        { class: "kk-semantic-list-group" },
        element("h3", { class: "kk-h3" }, text(`KaikeiAccount (${data.accounts.length})`)),
        element(
          "ul",
          { class: "kk-semantic-list", "data-object-list": "KaikeiAccount" },
          ...data.accounts.map((account) =>
            element(
              "li",
              {},
              element("strong", {}, text(`${account.code} ${account.nameJa}`)),
              text(` (${account.accountId} · ${account.category} · ${account.normalSide})`),
            ),
          ),
        ),
      ),
    );
  }

  if (data.journalEntries.length > 0) {
    sections.push(
      element(
        "div",
        { class: "kk-semantic-list-group" },
        element("h3", { class: "kk-h3" }, text(`KaikeiJournalEntry (${data.journalEntries.length})`)),
        element(
          "ul",
          { class: "kk-semantic-list", "data-object-list": "KaikeiJournalEntry" },
          ...data.journalEntries.map((entry) =>
            element(
              "li",
              {},
              element("strong", {}, text(entry.entryId)),
              text(
                ` · ${entry.entryDate} · ${entry.description || "(摘要なし)"} · ${entry.debitAccountId}→${entry.creditAccountId} · ${entry.amountMinor} ${entry.currency} · ${entry.status}${entry.reversedByEntryId ? ` (reversedBy:${entry.reversedByEntryId})` : ""}${entry.reversalOfEntryId ? ` (reversalOf:${entry.reversalOfEntryId})` : ""}`,
              ),
            ),
          ),
        ),
      ),
    );
  }

  if (data.taxFilingDrafts.length > 0) {
    sections.push(
      element(
        "div",
        { class: "kk-semantic-list-group" },
        element("h3", { class: "kk-h3" }, text(`KaikeiTaxFilingDraft (${data.taxFilingDrafts.length})`)),
        element(
          "ul",
          { class: "kk-semantic-list", "data-object-list": "KaikeiTaxFilingDraft" },
          ...data.taxFilingDrafts.map((draft) =>
            element(
              "li",
              {},
              element("strong", {}, text(draft.filingId)),
              text(` · FY${draft.fiscalYear} · ${draft.taxType} · ${draft.status} · autoSubmitProhibited=${String(draft.autoSubmitProhibited)}`),
            ),
          ),
        ),
      ),
    );
  }

  if (data.evidenceDocuments.length > 0 || data.invoices.length > 0 || data.statementImports.length > 0 || data.statutoryExports.length > 0) {
    sections.push(
      element(
        "p",
        { class: "kk-semantic-muted" },
        text(
          `証憑: ${data.evidenceDocuments.length} / 明細取込: ${data.statementImports.length} / 請求書: ${data.invoices.length} / 法定出力: ${data.statutoryExports.length}`,
        ),
      ),
    );
  }

  if (sections.length === 0) {
    sections.push(
      element(
        "p",
        { class: "kk-semantic-muted" },
        text("まだオントロジーオブジェクトがありません。まず Create Kaikei Ledger を実行してください。"),
      ),
    );
  }

  return element(
    "div",
    {
      class: "kk-semantic-objects",
      "data-screen-status": state["screen/status"],
      "data-pending-count": String(state.pending.length),
      "data-audit-count": String(data.auditCount),
    },
    ...sections,
  );
}

export function renderAuditTrail(records: readonly AuditRecord[]): ViewNode {
  if (records.length === 0) {
    return element("p", { class: "kk-semantic-muted" }, text("監査記録はまだありません。"));
  }
  return element(
    "ol",
    { class: "kk-semantic-audit-list", "data-audit-list": "" },
    ...records.slice(-10).reverse().map((record) =>
      element(
        "li",
        { "data-audit-outcome": record.outcome },
        text(
          `#${record.seq} ${record.op} (${record.actionApiName ?? "none"}) · ${record.outcome}${record.code ? `:${record.code}` : ""} · dryRun=${String(record.dryRunValidated)}${record.approvedBy ? ` · approvedBy=${record.approvedBy}` : ""}`,
        ),
      ),
    ),
  );
}

export function renderConfirmation(card: ConfirmationCard): ViewNode {
  const needsReauth = card.confirmMode === "card+reauth";
  const children: ViewNode[] = [
    element("h3", { id: "kk-semantic-confirm-title", class: "kk-h2" }, text(`${card.label} の人手承認`)),
    element(
      "dl",
      { class: "kk-semantic-confirm-meta" },
      element("dt", {}, text("操作")),
      element("dd", {}, text(`${card.op} (${card.actionApiName})`)),
      element("dt", {}, text("対象オブジェクト")),
      element("dd", {}, text(`${card.targetObjectApiName} / ${card.targetObjectId}`)),
      element("dt", {}, text("確認モード")),
      element("dd", {}, text(card.confirmMode)),
      element("dt", {}, text("引数ダイジェスト (SHA-256)")),
      element("dd", {}, text(card.argsSha256.slice(0, 16))),
    ),
    element("p", { id: "kk-semantic-confirm-disclosure" }, text(card.honestDisclosure)),
  ];

  if (needsReauth) {
    children.push(
      element(
        "label",
        { class: "kk-check kk-semantic-reauth", for: "kk-semantic-reauth-check" },
        element("input", { id: "kk-semantic-reauth-check", type: "checkbox", "data-reauth-confirm": "" }),
        text("本人による再認証を確認しました（監査記録・証憑・税務下書きは保持されます）"),
      ),
    );
  }

  children.push(
    element(
      "div",
      { class: "kk-actions" },
      element(
        "button",
        { type: "button", class: "dads-button", "data-type": "outline", "data-size": "sm", autofocus: "", "data-decision": "cancel" },
        text("キャンセル"),
      ),
      element(
        "button",
        { type: "button", class: "dads-button", "data-type": "solid-fill", "data-size": "sm", "data-decision": "approve" },
        text(needsReauth ? "再認証して承認する" : "承認して実行する"),
      ),
    ),
  );

  return element(
    "dialog",
    {
      class: "kk-panel kk-semantic-confirmation",
      "data-confirmation-id": card.id,
      "data-confirm-mode": card.confirmMode,
      "aria-labelledby": "kk-semantic-confirm-title",
      "aria-describedby": "kk-semantic-confirm-disclosure",
    },
    ...children,
  );
}

export function renderKaikeiSemanticPanel(
  state: KaikeiProjectionScreenState,
  auditRecords: readonly AuditRecord[] = [],
): ViewNode {
  const activeScreen = state["screen/id"];
  const screenContracts = operationsForScreen(activeScreen);

  return element(
    "section",
    {
      id: "kaikei-semantic-panel",
      class: "kk-panel kk-semantic",
      "data-screen": activeScreen,
      "data-ontology": state.auditMeta.ontologyApiName,
      tabindex: "-1",
    },
    element("h2", { class: "kk-h2" }, text("OSDK セマンティック操作パネル")),
    element(
      "p",
      { class: "kk-help" },
      text(
        `オントロジー (${state.auditMeta.ontologyApiName}) の定義から自動導出した操作契約 (${Object.keys(operations).length} アクション)。すべての操作はローカルで Dry-run 検証・人手承認カード・監査記録を経由します。`,
      ),
    ),
    element(
      "div",
      { class: "kk-semantic-tabs", role: "group", "aria-label": "オントロジー画面" },
      ...KAIKEI_SCREEN_IDS.map((screenId) =>
        element(
          "button",
          {
            type: "button",
            class: "dads-button",
            "data-type": screenId === activeScreen ? "solid-fill" : "outline",
            "data-size": "sm",
            "data-screen-tab": screenId,
            "aria-pressed": String(screenId === activeScreen),
          },
          text(KAIKEI_SCREEN_LABELS[screenId]),
        ),
      ),
    ),
    element("div", { "data-semantic-objects": "" }, renderScreenObjects(state)),
    element(
      "div",
      { class: "kk-semantic-actions" },
      ...screenContracts.map((contract) => renderAction(contract.op, state)),
      ...renderForbiddenOperations(activeScreen),
    ),
    element("p", { role: "status", class: "kk-semantic-status", "data-action-status": "" }),
    element("p", { role: "alert", tabindex: "-1", class: "kk-warnings kk-semantic-error", "data-tone": "error", hidden: "" }),
    element(
      "details",
      { class: "kk-details kk-semantic-audit", open: "" },
      element("summary", {}, text(`監査ログ (${auditRecords.length})`)),
      element("div", { "data-semantic-audit": "" }, renderAuditTrail(auditRecords)),
    ),
  );
}
