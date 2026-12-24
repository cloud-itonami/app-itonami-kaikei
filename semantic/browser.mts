import {
  createKaikeiSession,
  defaultScreen,
  operations,
  type ActionOutcome,
  type Actor,
  type ConfirmationCard,
  type ErrorCode,
  type KaikeiScreenId,
  type ParamValue,
} from "./session.mts";
import {
  renderAuditTrail,
  renderConfirmation,
  renderKaikeiSemanticPanel,
  renderScreenObjects,
  type ViewNode,
} from "./view.mts";

const ERROR_MESSAGES: Record<ErrorCode, string> = {
  UNKNOWN_OPERATION: "未定義の操作です。",
  POSTED_ENTRY_DELETE_FORBIDDEN: "AWAI-4171: 確定仕訳の無痕跡削除は禁止されています。反対仕訳を使用してください。",
  INVALID_ACTOR_KIND: "実行者種別が不正です。",
  INVALID_ACTOR_ID: "実行者 ID が必要です。",
  TARGET_OBJECT_MISMATCH: "対象オントロジーオブジェクトが契約と一致しません。",
  INVALID_PARAMETERS: "必須項目が未入力か、パラメータの形式がオントロジー契約と一致しません。",
  OBJECT_EXISTS: "同じ ID のオブジェクトが既に存在します。",
  OBJECT_NOT_FOUND: "対象のオブジェクトが見つかりません。",
  LEDGER_NOT_FOUND: "指定された帳簿（KaikeiLedger）が見つかりません。",
  ACCOUNT_NORMAL_SIDE_MISMATCH: "勘定科目の区分（category）と正常残高（normalSide）が一致しません。",
  SAME_DEBIT_CREDIT: "借方勘定と貸方勘定は異なる科目を指定してください。",
  INVALID_AMOUNT: "金額（amountMinor）は正の整数を指定してください。",
  FISCAL_YEAR_MISMATCH: "仕訳の会計年度（fiscalYear）が帳簿と一致しません。",
  TAX_RATE_UNKNOWN: "この日付の消費税率が確定していません。taxRateBps を明示してください。",
  ALREADY_REVERSED: "この仕訳は既に反対仕訳済みです。",
  INVALID_EVIDENCE_SHA256: "証憑の SHA-256 は 64 桁の 16 進文字列である必要があります。",
  INVALID_REGISTRATION_NUMBER: "適格請求書発行事業者登録番号は T + 13 桁の数字である必要があります。",
  AUTO_SUBMIT_FORBIDDEN: "AWAI-4076: 自動提出・代理署名は禁止されています。",
  MANUAL_CHECKLIST_INCOMPLETE: "本人の手動提出チェックリスト完了（manualChecklistCompleted）が必要です。",
  MAKER_APPROVER_SEPARATION: "AWAI-4076: 作成者と承認者は分離する必要があります。",
  STATUTORY_MASKING_FORBIDDEN: "AWAI-4171: 法定エクスポートで法定項目をマスクすることは禁止されています。",
  APPROVAL_NOT_PENDING: "この承認カードは処理済みです。",
  UNKNOWN_CONFIRMATION: "承認カードが見つからないか、既に使用済みです。",
  HUMAN_APPROVAL_REQUIRED: "この承認には人手（human）の確認が必要です。",
  REAUTH_REQUIRED: "AWAI-4151: 再認証の確認チェックが必要です。",
};

function createNode(document: Document, node: ViewNode): Node {
  if ("text" in node) return document.createTextNode(node.text);
  const el = document.createElement(node.tag);
  for (const [name, value] of Object.entries(node.attrs)) {
    el.setAttribute(name, value);
  }
  el.append(...node.children.map((child) => createNode(document, child)));
  return el;
}

function readFormParams(fieldset: HTMLFieldSetElement): Record<string, ParamValue> {
  const params: Record<string, ParamValue> = {};
  const controls = fieldset.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[data-param]");
  for (const control of controls) {
    const name = control.dataset.param;
    const dataType = control.dataset.type ?? "string";
    if (!name) continue;
    if (control instanceof HTMLInputElement && control.type === "checkbox") {
      params[name] = control.checked;
      continue;
    }
    const raw = control.value.trim();
    if (!raw) continue;
    if (dataType === "integer") {
      const parsed = Number(raw);
      if (Number.isInteger(parsed)) {
        params[name] = parsed;
      } else {
        // Keep invalid string so session validation fails closed.
        params[name] = raw;
      }
    } else {
      params[name] = raw;
    }
  }
  return params;
}

export function mountKaikeiSemantic(container: HTMLElement, initialScreen: KaikeiScreenId = defaultScreen) {
  const document = container.ownerDocument;
  const actor: Actor = { kind: "human", id: "browser-operator" };
  const session = createKaikeiSession();
  let activeScreen: KaikeiScreenId = initialScreen;
  let confirming = false;
  let lastStatus = "";
  let lastError = "";

  function announce(outcome: ActionOutcome, opLabel: string) {
    if (outcome.status === "rejected") {
      lastError = ERROR_MESSAGES[outcome.code] ?? outcome.code;
      lastStatus = "";
    } else if (outcome.status === "validated") {
      lastError = "";
      lastStatus = `${opLabel}: Dry-run 検証に成功しました（状態は変更されていません）。`;
    } else if (outcome.status === "applied") {
      lastError = "";
      lastStatus = `${opLabel}: 実行し、監査記録を追記しました。`;
    } else if (outcome.status === "cancelled") {
      lastError = "";
      lastStatus = `${opLabel}: 承認をキャンセルしました。`;
    } else if (outcome.status === "approval-required") {
      lastError = "";
      lastStatus = `${opLabel}: 人手承認カードを確認してください。`;
    }
  }

  function showConfirmation(card: ConfirmationCard, panel: HTMLElement) {
    confirming = true;
    const dialog = createNode(document, renderConfirmation(card)) as HTMLDialogElement;
    let settled = false;

    const finish = (decision: "approve" | "cancel") => {
      if (settled) return;
      settled = true;
      const reauthInput = dialog.querySelector<HTMLInputElement>("[data-reauth-confirm]");
      const reauthVerified = reauthInput ? reauthInput.checked : undefined;
      dialog.remove();
      confirming = false;
      const outcome = session.resolveConfirmation(card.id, decision, actor, { reauthVerified });
      announce(outcome, card.label);
      renderAll();
      // renderAll replaced the button that opened the card, so look it up again.
      const trigger = container.querySelector<HTMLButtonElement>(`[data-submit="${card.op}"]:not([disabled])`)
        ?? container.querySelector<HTMLButtonElement>(`[data-screen-tab="${activeScreen}"]`);
      trigger?.focus();
    };

    dialog.addEventListener(
      "close",
      () => {
        const decision = dialog.returnValue === "approve" ? "approve" : "cancel";
        dialog.returnValue = "";
        finish(decision);
      },
      { once: true },
    );

    for (const button of dialog.querySelectorAll<HTMLButtonElement>("[data-decision]")) {
      button.addEventListener("click", () => {
        const decision = button.dataset.decision === "approve" ? "approve" : "cancel";
        if (decision === "approve" && card.confirmMode === "card+reauth") {
          const reauthInput = dialog.querySelector<HTMLInputElement>("[data-reauth-confirm]");
          if (!reauthInput?.checked) {
            announce({ status: "rejected", code: "REAUTH_REQUIRED" }, card.label);
            const alertEl = panel.querySelector<HTMLElement>('[role="alert"]');
            if (alertEl) {
              alertEl.hidden = false;
              alertEl.textContent = lastError;
            }
            reauthInput?.focus();
            return;
          }
        }
        if (typeof dialog.close === "function" && dialog.open) {
          dialog.close(decision);
        }
        finish(decision);
      });
    }

    panel.append(dialog);
    if (typeof dialog.showModal === "function") {
      try {
        dialog.showModal();
      } catch {
        dialog.setAttribute("open", "");
      }
    } else {
      dialog.setAttribute("open", "");
    }
  }

  function prefillHelpfulIds(panel: HTMLElement) {
    const state = session.screen(activeScreen);
    const firstLedger = state.data.ledgers[0];
    if (firstLedger) {
      for (const input of panel.querySelectorAll<HTMLInputElement>('[data-param="ledgerId"]')) {
        if (!input.value) input.value = firstLedger.ledgerId;
      }
      for (const input of panel.querySelectorAll<HTMLInputElement>('[data-param="fiscalYear"]')) {
        if (!input.value) input.value = String(firstLedger.fiscalYear);
      }
      const resetTarget = panel.querySelector<HTMLInputElement>(
        '[data-action="kaikei.ledger.reset"] [data-param="objectToModifyParameter"]',
      );
      if (resetTarget && !resetTarget.value) resetTarget.value = firstLedger.ledgerId;
    }
    const firstPostedEntry = state.data.journalEntries.find(
      (entry) => entry.status === "posted" && !entry.reversedByEntryId,
    );
    if (firstPostedEntry) {
      const reverseTarget = panel.querySelector<HTMLInputElement>(
        '[data-action="kaikei.journal.reverse"] [data-param="objectToModifyParameter"]',
      );
      if (reverseTarget && !reverseTarget.value) reverseTarget.value = firstPostedEntry.entryId;
    }
    const firstDraftTax = state.data.taxFilingDrafts.find((draft) => draft.status === "draft");
    if (firstDraftTax) {
      const taxTarget = panel.querySelector<HTMLInputElement>(
        '[data-action="kaikei.tax.approve-manual-submit"] [data-param="objectToModifyParameter"]',
      );
      if (taxTarget && !taxTarget.value) taxTarget.value = firstDraftTax.filingId;
    }
  }

  function renderAll() {
    const state = session.screen(activeScreen);
    const records = session.audit();
    const panel = createNode(document, renderKaikeiSemanticPanel(state, records)) as HTMLElement;

    const statusEl = panel.querySelector<HTMLElement>("[data-action-status]");
    const alertEl = panel.querySelector<HTMLElement>('[role="alert"]');
    if (statusEl) statusEl.textContent = lastStatus;
    if (alertEl) {
      alertEl.hidden = !lastError;
      alertEl.textContent = lastError;
    }

    for (const tab of panel.querySelectorAll<HTMLButtonElement>("[data-screen-tab]")) {
      tab.addEventListener("click", () => {
        const nextScreen = tab.dataset.screenTab as KaikeiScreenId | undefined;
        if (!nextScreen || nextScreen === activeScreen) return;
        activeScreen = nextScreen;
        lastError = "";
        lastStatus = "";
        renderAll();
      });
    }

    const handleTrigger = (op: string, fieldset: HTMLFieldSetElement, validateOnly: boolean) => {
      if (confirming) return;
      const contract = operations[op];
      if (!contract) return;
      const params = readFormParams(fieldset);
      const outcome = session.dispatch({
        op,
        targetObjectApiName: contract.targetObjectApiName,
        actor,
        params,
        $validateOnly: validateOnly,
      });
      announce(outcome, contract.label);
      if (outcome.status === "approval-required") {
        const objectsSlot = panel.querySelector<HTMLElement>("[data-semantic-objects]");
        const auditSlot = panel.querySelector<HTMLElement>("[data-semantic-audit]");
        const auditSummary = panel.querySelector<HTMLElement>(".kk-semantic-audit > summary");
        const latestAudit = session.audit();
        if (objectsSlot) objectsSlot.replaceChildren(createNode(document, renderScreenObjects(session.screen(activeScreen))));
        if (auditSlot) auditSlot.replaceChildren(createNode(document, renderAuditTrail(latestAudit)));
        if (auditSummary) auditSummary.textContent = `監査ログ (${latestAudit.length})`;
        if (statusEl) statusEl.textContent = lastStatus;
        if (alertEl) {
          alertEl.hidden = true;
          alertEl.textContent = "";
        }
        showConfirmation(outcome.card, panel);
        return;
      }
      if (outcome.status === "validated" || outcome.status === "rejected") {
        // Keep form inputs intact so users can submit right after dry-run or fix validation errors.
        const auditSlot = panel.querySelector<HTMLElement>("[data-semantic-audit]");
        const auditSummary = panel.querySelector<HTMLElement>(".kk-semantic-audit > summary");
        const latestAudit = session.audit();
        if (auditSlot) auditSlot.replaceChildren(createNode(document, renderAuditTrail(latestAudit)));
        if (auditSummary) auditSummary.textContent = `監査ログ (${latestAudit.length})`;
        if (statusEl) statusEl.textContent = lastStatus;
        if (alertEl) {
          alertEl.hidden = !lastError;
          alertEl.textContent = lastError;
          if (lastError) alertEl.focus();
        }
        return;
      }
      renderAll();
    };

    for (const button of panel.querySelectorAll<HTMLButtonElement>("[data-validate]")) {
      const fieldset = button.closest("fieldset");
      const op = button.dataset.validate;
      if (fieldset && op) {
        button.addEventListener("click", () => handleTrigger(op, fieldset, true));
      }
    }

    for (const button of panel.querySelectorAll<HTMLButtonElement>("[data-submit]")) {
      const fieldset = button.closest("fieldset");
      const op = button.dataset.submit;
      if (fieldset && op && !fieldset.dataset.forbidden) {
        button.addEventListener("click", () => handleTrigger(op, fieldset, false));
      }
    }

    container.replaceChildren(panel);
    prefillHelpfulIds(panel);
  }

  renderAll();
  return session;
}

if (typeof document !== "undefined") {
  const mount = () => {
    const root = document.getElementById("kaikei-semantic-root");
    if (root && !root.dataset.mounted) {
      root.dataset.mounted = "true";
      mountKaikeiSemantic(root);
    }
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else {
    mount();
  }
}
