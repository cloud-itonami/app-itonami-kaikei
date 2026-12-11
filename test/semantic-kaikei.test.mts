import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  KAIKEI_ACTION_POLICIES,
  KAIKEI_FORBIDDEN_OPS,
  KaikeiOntologyService,
} from "../osdk/domain-engine.mts";
import { loadCompiledKaikeiModel } from "../osdk/in-process-foundry.mts";
import { ACCOUNT_CLASSES } from "../osdk/kaikei-rules.mts";
import { createKaikeiOsdkClient } from "../osdk/yataverse-client.mts";
import {
  createKaikeiSession,
  operations,
  operationsByActionApiName,
  type DispatchRequest,
} from "../semantic/session.mts";
import {
  renderAction,
  renderConfirmation,
  renderForbiddenOperations,
  renderKaikeiSemanticPanel,
  renderScreenObjects,
  type ViewNode,
} from "../semantic/view.mts";

const human = { kind: "human" as const, id: "owner:jun" };
const secondHuman = { kind: "human" as const, id: "reviewer:hanako" };
const agent = { kind: "agent" as const, id: "bot:Itonami" };

const fixedSession = () => createKaikeiSession(() => "2026-12-09T00:00:00.000Z");

function req(op: string, params: unknown, actor: { kind: string; id: string } = human): DispatchRequest {
  const contract = operations[op];
  return {
    op,
    targetObjectApiName: contract?.targetObjectApiName,
    actor,
    params,
  };
}

function allNodes(node: ViewNode): ViewNode[] {
  return "children" in node ? [node, ...node.children.flatMap(allNodes)] : [node];
}

test("every ontology action appears in the semantic projection with ontology-derived labels and required parameters", () => {
  const rawIr = JSON.parse(readFileSync(new URL("../osdk/ontology.json", import.meta.url), "utf8")) as {
    ontology: {
      objectTypes: Record<string, { objectType: { primaryKeys?: string[] } }>;
      actionTypes: Record<
        string,
        {
          actionType: {
            metadata: {
              apiName: string;
              displayMetadata: { displayName: string; description: string };
              parameterOrdering: string[];
              parameters: Record<
                string,
                {
                  type: { type: string; objectReference?: { objectTypeId: string } };
                  displayMetadata: { displayName: string };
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
                parameterValidations: Record<
                  string,
                  {
                    defaultValidation?: {
                      validation?: {
                        required?: { type: string };
                        allowedValues?: {
                          type: string;
                          oneOf?: { oneOf?: { labelledValues?: Array<{ label: string; value: { string: string } }> } };
                        };
                      };
                    };
                  }
                >;
              };
            };
          };
        }
      >;
    };
  };

  const parsedModel = loadCompiledKaikeiModel();
  const ontologyActionNames = Object.keys(rawIr.ontology.actionTypes);
  assert.equal(ontologyActionNames.length, 14);
  assert.equal(Object.keys(operations).length, ontologyActionNames.length);
  assert.equal(Object.keys(operationsByActionApiName).length, ontologyActionNames.length);

  for (const actionApiName of ontologyActionNames) {
    const irAction = rawIr.ontology.actionTypes[actionApiName].actionType;
    const parsedAction = parsedModel.actionTypes[actionApiName];
    const contract = operationsByActionApiName[actionApiName];

    assert.ok(contract, `Ontology action ${actionApiName} missing from semantic projection`);
    assert.equal(contract.label, irAction.metadata.displayMetadata.displayName);
    assert.equal(contract.description, irAction.metadata.displayMetadata.description);
    assert.equal(contract.op, KAIKEI_ACTION_POLICIES[actionApiName as keyof typeof KAIKEI_ACTION_POLICIES].op);

    const rule = irAction.actionTypeLogic.logic.rules[0];
    const expectedTarget =
      rule.type === "addObjectRule"
        ? rule.addObjectRule!.objectTypeId
        : irAction.metadata.parameters[rule.modifyObjectRule!.objectToModify].type.objectReference!.objectTypeId;
    assert.equal(contract.targetObjectApiName, expectedTarget);

    assert.deepEqual(
      contract.parameters.map((p) => p.name),
      irAction.metadata.parameterOrdering,
      `Parameter ordering mismatch for ${actionApiName}`,
    );

    const expectedPk = rawIr.ontology.objectTypes[expectedTarget].objectType.primaryKeys?.[0];
    for (const paramName of irAction.metadata.parameterOrdering) {
      const projected = contract.parameters.find((p) => p.name === paramName);
      assert.ok(projected, `Missing parameter ${paramName} on ${actionApiName}`);
      assert.equal(projected.label, irAction.metadata.parameters[paramName].displayMetadata.displayName);

      const parsedParam = parsedAction.parameters[paramName];
      assert.equal(projected.ontologyRequired, parsedParam.required);
      if (parsedParam.required) {
        assert.equal(projected.required, true, `Ontology-required parameter ${actionApiName}.${paramName} must be required`);
      }
      if (rule.type === "addObjectRule" && paramName === expectedPk) {
        assert.equal(projected.isPrimaryKey, true);
        assert.equal(projected.required, true, `Primary key ${actionApiName}.${paramName} must be required on create`);
      }
      if (parsedParam.allowed) {
        assert.deepEqual(
          projected.options.map((opt) => opt.value),
          parsedParam.allowed,
          `Allowed values mismatch for ${actionApiName}.${paramName}`,
        );
      }
    }
  }

  // Verify create-kaikei-account inherits ACCOUNT_CLASSES and debit/credit from ontology.mts
  const createAccount = operationsByActionApiName["create-kaikei-account"];
  const categoryParam = createAccount.parameters.find((p) => p.name === "category")!;
  const normalSideParam = createAccount.parameters.find((p) => p.name === "normalSide")!;
  assert.equal(categoryParam.required, true);
  assert.deepEqual(categoryParam.options.map((o) => o.value), [...ACCOUNT_CLASSES]);
  assert.equal(normalSideParam.required, true);
  assert.deepEqual(normalSideParam.options.map((o) => o.value), ["debit", "credit"]);
});

test("pure ViewNode tree renders ontology-derived fields, options, disabled state, confirm state, and keeps user text safe", () => {
  const session = fixedSession();
  const emptyState = session.screen("kaikei.ledger");
  assert.equal(emptyState["screen/status"], "empty");

  // 1) create-kaikei-account in empty state: disabled because no ledger exists yet, with all ontology fields & options
  const accountActionNode = renderAction("kaikei.account.create", emptyState);
  const accountNodes = allNodes(accountActionNode);
  const accountFieldset = accountNodes.find((n) => "tag" in n && n.tag === "fieldset");
  assert.ok(accountFieldset && "tag" in accountFieldset);
  assert.equal(accountFieldset.attrs["data-action-api"], "create-kaikei-account");
  assert.equal(accountFieldset.attrs["data-confirm-mode"], "none");
  assert.equal(accountFieldset.attrs.disabled, "");

  const accountReason = accountNodes.find((n) => "tag" in n && "data-disabled-reason" in n.attrs);
  assert.ok(accountReason && "tag" in accountReason);
  assert.equal("hidden" in accountReason.attrs, false);

  const labelTargets = new Set(accountNodes.flatMap((n) => ("tag" in n && n.tag === "label" ? [n.attrs.for] : [])));
  const paramControls = accountNodes.filter((n) => "tag" in n && "data-param" in n.attrs);
  assert.equal(paramControls.length, operations["kaikei.account.create"].parameters.length);
  for (const control of paramControls) {
    assert.ok("tag" in control);
    assert.ok(labelTargets.has(control.attrs.id), `Missing label for ${control.attrs["data-param"]}`);
    const contractParam = operations["kaikei.account.create"].parameters.find(
      (p) => p.name === control.attrs["data-param"],
    )!;
    assert.equal("required" in control.attrs, contractParam.required);
  }
  const categoryOptions = accountNodes.flatMap((n) =>
    "tag" in n && n.tag === "select" && n.attrs["data-param"] === "category"
      ? n.children.flatMap((c) => ("tag" in c && c.tag === "option" ? [c.attrs.value] : []))
      : [],
  );
  assert.deepEqual(categoryOptions, ["", ...ACCOUNT_CLASSES]);

  // 2) Confirm-gated actions show confirm state + honest disclosure badge and disabled state when preconditions unmet
  const reverseDisabledNodes = allNodes(renderAction("kaikei.journal.reverse", session.screen("kaikei.journal")));
  const reverseFieldset = reverseDisabledNodes.find((n) => "tag" in n && n.tag === "fieldset")!;
  assert.ok("tag" in reverseFieldset);
  assert.equal(reverseFieldset.attrs["data-confirm-mode"], "card");
  assert.equal(reverseFieldset.attrs.disabled, "");
  assert.ok(reverseDisabledNodes.some((n) => "tag" in n && n.attrs["data-confirm-badge"] === "card"));
  assert.ok(
    reverseDisabledNodes.some(
      (n) => "tag" in n && n.tag === "button" && n.attrs["data-submit"] === "kaikei.journal.reverse" && n.attrs.disabled === "",
    ),
  );

  // Forbidden delete operation is always rendered disabled with AWAI-4171 reason
  const forbiddenNodes = renderForbiddenOperations("kaikei.journal").flatMap(allNodes);
  assert.ok(
    forbiddenNodes.some(
      (n) => "tag" in n && n.tag === "fieldset" && n.attrs["data-action"] === "kaikei.journal.delete" && n.attrs.disabled === "",
    ),
  );

  // 3) Create ledger with untrusted title -> account action becomes enabled, untrusted text stays pure text (no XSS)
  const untrustedName = '<img src=x onerror="alert(1)">';
  assert.equal(
    session.dispatch(req("kaikei.ledger.create", { ledgerId: "l-1", fiscalYear: 2025, entityName: untrustedName })).status,
    "applied",
  );
  const readyState = session.screen("kaikei.ledger");
  assert.equal(readyState["screen/status"], "ready");

  const enabledAccountFieldset = renderAction("kaikei.account.create", readyState);
  assert.ok("tag" in enabledAccountFieldset);
  assert.equal("disabled" in enabledAccountFieldset.attrs, false);

  const resetNodes = allNodes(renderAction("kaikei.ledger.reset", readyState));
  assert.ok(resetNodes.some((n) => "tag" in n && n.attrs["data-confirm-badge"] === "card+reauth"));

  const panelNodes = allNodes(renderKaikeiSemanticPanel(readyState, session.audit()));
  const objectNodes = allNodes(renderScreenObjects(readyState));
  assert.ok(objectNodes.some((n) => "text" in n && n.text === untrustedName));
  assert.ok(panelNodes.every((n) => "text" in n || n.tag !== "h1"));
  assert.ok(panelNodes.every((n) => "text" in n || (n.tag !== "img" && !Object.hasOwn(n.attrs, "onerror"))));
});

test("dry-run validation, domain rules, forbidden delete guard, and audit log preserve existing invariants", () => {
  const session = fixedSession();

  // Dry-run validates without mutating state
  const createLedgerReq = req("kaikei.ledger.create", { ledgerId: "ledger-2025", fiscalYear: 2025, entityName: "合成商店" }, agent);
  assert.deepEqual(session.dispatch({ ...createLedgerReq, $validateOnly: true }), { status: "validated" });
  assert.equal(session.screen().data.ledgers.length, 0);
  assert.equal(session.audit().at(-1)?.dryRunValidated, true);
  assert.equal(session.audit().at(-1)?.outcome, "validated");

  assert.deepEqual(session.dispatch(createLedgerReq), { status: "applied" });
  assert.equal(session.screen().data.ledgers.length, 1);

  // Account normalSide mismatch fails closed (kaikei-rules.mts)
  assert.deepEqual(
    session.dispatch(
      req("kaikei.account.create", {
        accountId: "acct-bad",
        ledgerId: "ledger-2025",
        code: "101",
        nameJa: "現金",
        category: "current-asset",
        normalSide: "credit",
      }),
    ),
    { status: "rejected", code: "ACCOUNT_NORMAL_SIDE_MISMATCH" },
  );

  // Valid accounts succeed
  assert.equal(
    session.dispatch(
      req("kaikei.account.create", {
        accountId: "acct-cash",
        ledgerId: "ledger-2025",
        code: "101",
        nameJa: "現金",
        category: "current-asset",
        normalSide: "debit",
      }),
    ).status,
    "applied",
  );
  assert.equal(
    session.dispatch(
      req("kaikei.account.create", {
        accountId: "acct-sales",
        ledgerId: "ledger-2025",
        code: "401",
        nameJa: "売上高",
        category: "revenue",
        normalSide: "credit",
      }),
    ).status,
    "applied",
  );

  // Guard rejections leave state intact and are audited
  const before = session.screen("kaikei.journal");
  const badRequests: Array<[DispatchRequest, string]> = [
    [{ ...req("kaikei.journal.post", { entryId: "je-x" }), actor: undefined }, "INVALID_ACTOR_KIND"],
    [req("kaikei.journal.post", { entryId: "je-x" }, { kind: "human", id: " " }), "INVALID_ACTOR_ID"],
    [{ ...req("kaikei.journal.post", { entryId: "je-x" }), targetObjectApiName: "KaikeiLedger" }, "TARGET_OBJECT_MISMATCH"],
    [{ ...req("kaikei.journal.post", {}), op: "kaikei.nonexistent" }, "UNKNOWN_OPERATION"],
    [
      req("kaikei.journal.post", {
        entryId: "je-same",
        ledgerId: "ledger-2025",
        fiscalYear: 2025,
        entryDate: "2025-05-01",
        debitAccountId: "acct-cash",
        creditAccountId: "acct-cash",
        amountMinor: 1000,
      }),
      "SAME_DEBIT_CREDIT",
    ],
    [
      req("kaikei.journal.post", {
        entryId: "je-zero",
        ledgerId: "ledger-2025",
        fiscalYear: 2025,
        entryDate: "2025-05-01",
        debitAccountId: "acct-cash",
        creditAccountId: "acct-sales",
        amountMinor: 0,
      }),
      "INVALID_AMOUNT",
    ],
    [
      req("kaikei.journal.post", {
        entryId: "je-fy",
        ledgerId: "ledger-2025",
        fiscalYear: 2026,
        entryDate: "2025-05-01",
        debitAccountId: "acct-cash",
        creditAccountId: "acct-sales",
        amountMinor: 1000,
      }),
      "FISCAL_YEAR_MISMATCH",
    ],
    [
      { op: "kaikei.journal.delete", targetObjectApiName: "KaikeiJournalEntry", actor: agent, params: { entryId: "je-1" } },
      "POSTED_ENTRY_DELETE_FORBIDDEN",
    ],
    [
      req("kaikei.export.statutory", {
        exportId: "exp-mask",
        ledgerId: "ledger-2025",
        fiscalYear: 2025,
        format: "e-tax-csv",
        unmaskedStatutoryFields: false,
      }),
      "STATUTORY_MASKING_FORBIDDEN",
    ],
  ];

  for (const [input, expectedCode] of badRequests) {
    assert.deepEqual(session.dispatch(input), { status: "rejected", code: expectedCode });
    assert.equal(session.screen("kaikei.journal").data.journalEntries.length, before.data.journalEntries.length);
    const lastAudit = session.audit().at(-1)!;
    assert.equal(lastAudit.outcome, "rejected");
    assert.equal(lastAudit.code, expectedCode);
    assert.equal(lastAudit.dryRunValidated, false);
  }
});

test("approval-gated actions require human confirmation cards, enforce reauth and maker/approver separation, and block replay", () => {
  const session = fixedSession();
  session.dispatch(req("kaikei.ledger.create", { ledgerId: "ledger-2025", fiscalYear: 2025, entityName: "Synthetic Studio" }, agent));
  session.dispatch(
    req("kaikei.journal.post", {
      entryId: "je-1",
      ledgerId: "ledger-2025",
      fiscalYear: 2025,
      entryDate: "2025-05-01",
      description: "合成売上",
      debitAccountId: "acct-cash",
      creditAccountId: "acct-sales",
      amountMinor: 11000,
    }, agent),
  );

  // 1) Journal reversal (confirmMode = "card"): dry-run validates without card; dispatch creates pending card
  const reverseReq = req(
    "kaikei.journal.reverse",
    { objectToModifyParameter: "je-1", reversedByEntryId: "je-1-rev", description: "誤記訂正" },
    agent,
  );
  assert.deepEqual(session.dispatch({ ...reverseReq, $validateOnly: true }), { status: "validated" });
  assert.equal(session.screen("kaikei.journal").pending.length, 0);

  const pendingOutcome = session.dispatch(reverseReq);
  assert.equal(pendingOutcome.status, "approval-required");
  assert.equal(pendingOutcome.card.confirmMode, "card");
  assert.match(pendingOutcome.card.argsSha256, /^[0-9a-f]{64}$/);

  // Rendered confirmation dialog has accessible metadata and cancel/approve buttons
  const dialogNodes = allNodes(renderConfirmation(pendingOutcome.card));
  assert.ok(dialogNodes.some((n) => "tag" in n && n.tag === "dialog" && n.attrs["data-confirm-mode"] === "card"));
  assert.ok(dialogNodes.some((n) => "tag" in n && n.attrs["data-decision"] === "cancel"));
  assert.ok(dialogNodes.some((n) => "tag" in n && n.attrs["data-decision"] === "approve"));

  // Agent cannot approve
  assert.deepEqual(session.resolveConfirmation(pendingOutcome.card.id, "approve", agent), {
    status: "rejected",
    code: "HUMAN_APPROVAL_REQUIRED",
  });
  assert.equal(session.screen("kaikei.journal").data.journalEntries.length, 1);

  // Human approves -> appends reversal entry & marks original reversed (append-only)
  assert.deepEqual(session.resolveConfirmation(pendingOutcome.card.id, "approve", human), { status: "applied" });
  const entries = session.screen("kaikei.journal").data.journalEntries;
  assert.equal(entries.length, 2);
  const orig = entries.find((e) => e.entryId === "je-1")!;
  const rev = entries.find((e) => e.entryId === "je-1-rev")!;
  assert.equal(orig.status, "reversed");
  assert.equal(orig.reversedByEntryId, "je-1-rev");
  assert.equal(rev.reversalOfEntryId, "je-1");
  assert.equal(rev.debitAccountId, "acct-sales");
  assert.equal(rev.creditAccountId, "acct-cash");

  const appliedAudit = session.audit().at(-1)!;
  assert.equal(appliedAudit.approvedBy, human.id);
  assert.equal(appliedAudit.approvalReceiptId, pendingOutcome.card.id);
  assert.equal(appliedAudit.dryRunValidated, true);

  // Replay fails closed
  assert.deepEqual(session.resolveConfirmation(pendingOutcome.card.id, "approve", human), {
    status: "rejected",
    code: "UNKNOWN_CONFIRMATION",
  });

  // 2) Tax filing manual approval (AWAI-4076): maker != approver
  session.dispatch(
    req("kaikei.tax.draft.create", {
      filingId: "tax-2025",
      ledgerId: "ledger-2025",
      fiscalYear: 2025,
      taxType: "blue-return",
      grossIncomeMinor: 1000000,
      deductionsMinor: 650000,
      estimatedTaxMinor: 17500,
    }, human),
  );
  const taxCard = session.dispatch(
    req("kaikei.tax.approve-manual-submit", {
      objectToModifyParameter: "tax-2025",
      manualChecklistCompleted: true,
      autoSubmitProhibited: true,
    }, agent),
  );
  assert.equal(taxCard.status, "approval-required");
  assert.deepEqual(session.resolveConfirmation(taxCard.card.id, "approve", human), {
    status: "rejected",
    code: "MAKER_APPROVER_SEPARATION",
  });
  const taxCard2 = session.dispatch(
    req("kaikei.tax.approve-manual-submit", {
      objectToModifyParameter: "tax-2025",
      manualChecklistCompleted: true,
      autoSubmitProhibited: true,
    }, agent),
  );
  assert.equal(taxCard2.status, "approval-required");
  assert.deepEqual(session.resolveConfirmation(taxCard2.card.id, "approve", secondHuman), { status: "applied" });
  assert.equal(session.screen("kaikei.tax").data.taxFilingDrafts[0].status, "approved-for-manual-submit");

  // 3) Ledger reset (AWAI-4151, confirmMode = "card+reauth"): requires reauth checkbox, retains audits/evidence/tax
  session.dispatch(
    req("kaikei.evidence.register", {
      evidenceId: "ev-1",
      ledgerId: "ledger-2025",
      fiscalYear: 2025,
      docKind: "receipt",
      fileName: "receipt.pdf",
      sha256: "a".repeat(64),
      byteLength: 512,
    }, agent),
  );
  const resetCard = session.dispatch(req("kaikei.ledger.reset", { objectToModifyParameter: "ledger-2025" }, human));
  assert.equal(resetCard.status, "approval-required");
  assert.equal(resetCard.card.confirmMode, "card+reauth");
  const reauthDialogNodes = allNodes(renderConfirmation(resetCard.card));
  assert.ok(reauthDialogNodes.some((n) => "tag" in n && "data-reauth-confirm" in n.attrs));

  assert.deepEqual(session.resolveConfirmation(resetCard.card.id, "approve", human, { reauthVerified: false }), {
    status: "rejected",
    code: "REAUTH_REQUIRED",
  });
  assert.deepEqual(session.resolveConfirmation(resetCard.card.id, "approve", human, { reauthVerified: true }), {
    status: "applied",
  });
  const afterReset = session.screen("kaikei.ledger");
  assert.equal(afterReset.data.ledgers[0].status, "reset-retained-history");
  assert.equal(afterReset.data.evidenceDocuments.length, 1);
  assert.equal(afterReset.data.taxFilingDrafts.length, 1);
  assert.ok(session.audit().every((a) => a.retainedOnReset === true));
});

test("semantic projection screen contract stays aligned with KaikeiOntologyService with zero network access", async () => {
  const handle = await createKaikeiOsdkClient({
    mode: "in-process",
    hostOptions: { keyBytes: randomBytes(32), storeId: "semantic-parity-store" },
  });
  if (handle.mode !== "in-process") assert.fail("expected in-process mode");
  const svc = new KaikeiOntologyService(handle.client);
  await svc.createLedger({ ledgerId: "l-parity", fiscalYear: 2025, entityName: "Parity Co", actor: agent });

  const engineScreen = await svc.buildScreenState("kaikei.journal", "l-parity");
  const semanticSession = fixedSession();
  const semanticScreen = semanticSession.screen("kaikei.journal");

  assert.equal(semanticScreen.auditMeta.ontologyApiName, engineScreen.ontologyApiName);
  for (const op of engineScreen.ops) {
    assert.ok(Object.hasOwn(operations, op), `Domain engine op ${op} missing from semantic projection`);
  }
  for (const forbidden of KAIKEI_FORBIDDEN_OPS) {
    assert.ok(engineScreen.disabledOps.some((d) => d.op === forbidden.op));
    assert.ok(semanticScreen.disabledOps.some((d) => d.op === forbidden.op));
  }
  assert.equal(handle.host.getNetworkAttemptCount(), 0);
});
