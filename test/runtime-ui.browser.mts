import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { after, before, test, type TestContext } from "node:test";
import { chromium, type Browser, type Page } from "playwright-core";

const dist = new URL("../out/site/", import.meta.url);
const fixtures = new URL("./fixtures/", import.meta.url);
const origin = "http://localhost";

const contentTypes: Record<string, string> = {
  html: "text/html; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  cljs: "text/plain; charset=utf-8",
  css: "text/css; charset=utf-8",
  json: "application/json; charset=utf-8",
};

let browser: Browser | undefined;

before(async () => {
  assert.ok(existsSync(new URL("index.html", dist)), "Run pnpm run build before the browser tests");
  browser = await chromium.launch(
    process.env.CHROME_BIN
      ? { executablePath: process.env.CHROME_BIN }
      : { channel: "chrome" },
  );
  console.log(`Headless Chrome ${browser.version()}`);
});

after(async () => {
  await browser?.close();
});

interface AppSession {
  page: Page;
  outsideRequests: string[];
  pageErrors: string[];
}

async function openApp(t: TestContext): Promise<AppSession> {
  assert.ok(browser, "browser not launched");
  const context = await browser.newContext({ locale: "ja-JP" });
  const page = await context.newPage();
  t.after(() => context.close());

  const outsideRequests: string[] = [];
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) {
      outsideRequests.push(url.href);
      return route.abort();
    }
    const file = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    if (
      !/^[a-zA-Z0-9._-]+(?:\/[a-zA-Z0-9._-]+)*\.(?:html|js|cljs|css|json)$/.test(file)
      || file.split("/").includes("..")
    ) {
      return route.fulfill({ status: 404 });
    }
    const target = new URL(file, dist);
    if (!existsSync(target)) {
      return route.fulfill({ status: 404 });
    }
    const ext = file.split(".").at(-1) ?? "";
    const contentType = contentTypes[ext];
    if (contentType) {
      return route.fulfill({
        status: 200,
        contentType,
        body: await readFile(target),
      });
    }
    return route.fulfill({ path: fileURLToPath(target) });
  });

  await page.goto(origin);
  await page.locator(".kk-toolbar").waitFor({ state: "visible", timeout: 20_000 });

  return { page, outsideRequests, pageErrors };
}

test("boots empty, seeds sample ledger, navigates financial statements, and persists in IndexedDB across reload", async (t) => {
  const { page, outsideRequests, pageErrors } = await openApp(t);

  assert.match(await page.locator("h1.kk-title").innerText(), /kaikei\s+会計/);
  assert.equal(await page.locator(".kk-empty h2").textContent(), "まだ仕訳がありません");

  const toolbar = page.locator(".kk-toolbar");
  assert.equal(await toolbar.getByRole("button", { name: "書き出す" }).isDisabled(), true);
  assert.equal(await toolbar.getByRole("button", { name: "すべて消去" }).isDisabled(), true);

  await toolbar.getByRole("button", { name: "サンプルを読み込む" }).click();

  await page.locator("#kk-tb-heading").waitFor({ state: "visible" });
  assert.equal(await page.locator("#kk-tb-heading").textContent(), "残高試算表");
  assert.equal(await toolbar.getByRole("button", { name: "書き出す" }).isEnabled(), true);
  assert.equal(await toolbar.getByRole("button", { name: "すべて消去" }).isEnabled(), true);

  const tbRows = page.locator("section[aria-labelledby='kk-tb-heading'] tbody tr");
  assert.ok((await tbRows.count()) >= 10, `expected >= 10 trial balance rows, got ${await tbRows.count()}`);
  const tbText = await page.locator("section[aria-labelledby='kk-tb-heading']").innerText();
  assert.match(tbText, /普通預金/);
  assert.match(tbText, /売上高/);
  assert.match(tbText, /仕入高/);
  assert.match(await page.locator(".kk-checks").innerText(), /すべての仕訳が貸借一致し/);

  const tabs = page.locator(".kk-tabs");
  await tabs.getByRole("button", { name: "損益計算書" }).click();
  await page.locator("#kk-pl-heading").waitFor({ state: "visible" });
  assert.equal(await page.locator("#kk-pl-heading").textContent(), "損益計算書");
  assert.match(await page.locator("section[aria-labelledby='kk-pl-heading']").innerText(), /売上総利益/);

  await page.getByRole("button", { name: "米国式（QBO の区分）" }).click();
  await page.waitForFunction(() => document.querySelector("#kk-pl-heading")?.textContent === "Profit and Loss");
  assert.equal(await page.locator("#kk-pl-heading").textContent(), "Profit and Loss");
  assert.match(await page.locator("section[aria-labelledby='kk-pl-heading']").innerText(), /Net Income/);
  await page.getByRole("button", { name: "日本の段階利益" }).click();
  await page.waitForFunction(() => document.querySelector("#kk-pl-heading")?.textContent === "損益計算書");
  assert.equal(await page.locator("#kk-pl-heading").textContent(), "損益計算書");

  await tabs.getByRole("button", { name: "貸借対照表" }).click();
  await page.locator("#kk-bs-heading").waitFor({ state: "visible" });
  const bsText = await page.locator("section[aria-labelledby='kk-bs-heading']").innerText();
  assert.match(bsText, /資産の部/);
  assert.match(bsText, /負債・純資産の部/);

  await tabs.getByRole("button", { name: "仕訳帳" }).click();
  await page.locator("#kk-journal-heading").waitFor({ state: "visible" });
  assert.ok((await page.locator("ol.kk-entries > li.kk-entry").count()) >= 9);

  // Reload and confirm IndexedDB persistence with zero network access.
  await page.reload();
  await page.locator("#kk-tb-heading").waitFor({ state: "visible", timeout: 20_000 });
  assert.ok((await page.locator("section[aria-labelledby='kk-tb-heading'] tbody tr").count()) >= 10);
  assert.equal(await toolbar.getByRole("button", { name: "書き出す" }).isEnabled(), true);

  assert.deepEqual(pageErrors, []);
  assert.equal(outsideRequests.length, 0, `Unexpected outside requests: ${outsideRequests.join(", ")}`);
});

test("imports MoneyForward CSV locally and guards destructive clear with explicit cancel and confirm", async (t) => {
  const { page, outsideRequests, pageErrors } = await openApp(t);
  const mfCsv = await readFile(new URL("mf.csv", fixtures), "utf8");

  const toolbar = page.locator(".kk-toolbar");
  await toolbar.getByRole("button", { name: "取り込む" }).click();
  await page.locator("#kk-import-heading").waitFor({ state: "visible" });

  const importSubmit = page.getByRole("button", { name: "貼り付けたテキストを取り込む" });
  assert.equal(await importSubmit.isDisabled(), true);

  await page.locator("#kk-import-text").fill(mfCsv);
  await page.waitForFunction(() => {
    const btn = Array.from(document.querySelectorAll("button"))
      .find((b) => b.textContent?.trim() === "貼り付けたテキストを取り込む");
    return Boolean(btn && !btn.disabled);
  });
  assert.equal(await importSubmit.isEnabled(), true);
  await importSubmit.click();

  await page.locator(".kk-result[role='status']").waitFor({ state: "visible" });
  const resultText = await page.locator(".kk-result[role='status']").innerText();
  assert.match(resultText, /マネーフォワード/);
  assert.match(resultText, /4 件の仕訳/);

  await page.locator("#kk-tb-heading").waitFor({ state: "visible" });
  const tbText = await page.locator("section[aria-labelledby='kk-tb-heading']").innerText();
  assert.match(tbText, /消耗品費/);
  assert.match(tbText, /売掛金/);
  assert.match(tbText, /地代家賃/);

  // Destructive clear confirmation: cancelling keeps all imported rows.
  await toolbar.getByRole("button", { name: "すべて消去" }).click();
  const confirmClearButton = toolbar.getByRole("button", { name: "本当にすべて消去する" });
  await confirmClearButton.waitFor({ state: "visible" });
  await toolbar.getByRole("button", { name: "やめる" }).click();
  await confirmClearButton.waitFor({ state: "hidden" });
  assert.equal(await confirmClearButton.count(), 0);
  assert.ok((await page.locator("section[aria-labelledby='kk-tb-heading'] tbody tr").count()) >= 6);

  // Confirming clear wipes IndexedDB and returns to empty state across reload.
  await toolbar.getByRole("button", { name: "すべて消去" }).click();
  await toolbar.getByRole("button", { name: "本当にすべて消去する" }).click();
  await page.locator(".kk-empty h2").waitFor({ state: "visible" });
  assert.equal(await toolbar.getByRole("button", { name: "書き出す" }).isDisabled(), true);
  assert.equal(await toolbar.getByRole("button", { name: "すべて消去" }).isDisabled(), true);

  await page.reload();
  await page.locator(".kk-empty h2").waitFor({ state: "visible", timeout: 20_000 });
  assert.equal(await toolbar.getByRole("button", { name: "すべて消去" }).isDisabled(), true);

  assert.deepEqual(pageErrors, []);
  assert.equal(outsideRequests.length, 0, `Unexpected outside requests: ${outsideRequests.join(", ")}`);
});

test("manages invoices, posts an issued invoice to the ledger, and creates a new draft invoice", async (t) => {
  const { page, outsideRequests, pageErrors } = await openApp(t);

  await page.locator(".kk-toolbar").getByRole("button", { name: "サンプルを読み込む" }).click();
  await page.locator("#kk-tb-heading").waitFor({ state: "visible" });

  await page.locator(".kk-tabs").getByRole("button", { name: "請求書" }).click();
  await page.locator("#kk-invoices-heading").waitFor({ state: "visible" });

  const invTable = page.locator("section[aria-labelledby='kk-invoices-heading'] table");
  await invTable.waitFor({ state: "visible" });
  assert.match(await invTable.innerText(), /INV-0001/);
  assert.match(await invTable.innerText(), /株式会社みなと/);
  assert.match(await invTable.innerText(), /INV-0002/);

  await invTable.getByRole("button", { name: "INV-0001" }).click();
  await page.locator("#kk-invoice-detail-heading").waitFor({ state: "visible" });
  assert.equal(await page.locator("#kk-invoice-detail-heading").textContent(), "請求書 INV-0001");
  assert.match(await page.locator("article.kk-invoice").innerText(), /ご請求金額\s+59,320 円/);

  const postButton = page.locator("section[aria-labelledby='kk-invoice-detail-heading']")
    .getByRole("button", { name: "帳簿に計上" });
  assert.equal(await postButton.isEnabled(), true);
  await postButton.click();

  await page.locator("section[aria-labelledby='kk-invoice-detail-heading']")
    .getByRole("button", { name: "計上し直す" })
    .waitFor({ state: "visible" });
  assert.match(
    await page.locator("section[aria-labelledby='kk-invoice-detail-heading']").innerText(),
    /計上済み/,
  );

  // Create a new sales invoice locally via the editor.
  await page.locator("section[aria-labelledby='kk-invoices-heading']")
    .getByRole("button", { name: "新しい請求書" })
    .click();
  await page.locator("#kk-invoice-editor-heading").waitFor({ state: "visible" });

  await page.locator("#kk-inv-number").fill("INV-0099");
  await page.locator("#kk-inv-partner").fill("テスト取引先株式会社");
  await page.locator("#kk-inv-subject").fill("テスト設計作業");
  await page.getByLabel("行 1 の内容").fill("設計レビュー");
  await page.getByLabel("行 1 の数量").fill("2");
  await page.getByLabel("行 1 の単価").fill("25000");

  await page.locator("section[aria-labelledby='kk-invoice-editor-heading']")
    .getByRole("button", { name: "保存する" })
    .click();

  await page.locator("#kk-invoice-detail-heading").waitFor({ state: "visible" });
  assert.equal(await page.locator("#kk-invoice-detail-heading").textContent(), "請求書 INV-0099");
  assert.match(await page.locator("article.kk-invoice").innerText(), /テスト取引先株式会社 御中/);
  assert.match(await invTable.innerText(), /INV-0099/);

  assert.deepEqual(pageErrors, []);
  assert.equal(outsideRequests.length, 0, `Unexpected outside requests: ${outsideRequests.join(", ")}`);
});

test("imports bank statement file locally, keeps lines unposted until approved, and posts an approved line", async (t) => {
  const { page, outsideRequests, pageErrors } = await openApp(t);

  await page.locator(".kk-toolbar").getByRole("button", { name: "取り込む" }).click();
  await page.locator("#kk-import-heading").waitFor({ state: "visible" });
  await page.locator("#kk-import-file").setInputFiles(
    fileURLToPath(new URL("freee-statement-bank.csv", fixtures)),
  );

  await page.locator(".kk-result[role='status']").waitFor({ state: "visible" });
  assert.match(await page.locator(".kk-result[role='status']").innerText(), /3 行の明細/);

  await page.locator(".kk-tabs").getByRole("button", { name: "明細" }).click();
  await page.locator("#kk-statements-heading").waitFor({ state: "visible" });
  await page.locator("#kk-statement-lines-heading").waitFor({ state: "visible" });

  const linesSection = page.locator("section[aria-labelledby='kk-statement-lines-heading']");
  const batchPostButton = linesSection.getByRole("button", { name: /選んだ行を計上する/ });
  assert.equal(await batchPostButton.isDisabled(), true);
  assert.match(await linesSection.innerText(), /freee-statement-bank\.csv/);
  assert.match(await linesSection.innerText(), /ﾌﾘｺﾐﾃｽｳﾘﾖｳ/);

  // Open a statement line and verify manual posting requires explicit account entry & click.
  await linesSection.getByRole("button", { name: "ﾌﾘｺﾐﾃｽｳﾘﾖｳ" }).click();
  const detail = page.locator("section[aria-labelledby='kk-statement-line-heading']");
  await detail.waitFor({ state: "visible" });
  assert.match(await detail.innerText(), /未処理/);

  const postLineButton = detail.getByRole("button", { name: "計上する", exact: true });
  assert.equal(await postLineButton.isDisabled(), true);

  await page.locator("#kk-st-account").fill("支払手数料");
  await page.waitForFunction(() => {
    const section = document.querySelector("section[aria-labelledby='kk-statement-line-heading']");
    const btn = Array.from(section?.querySelectorAll("button") ?? [])
      .find((b) => b.textContent?.trim() === "計上する");
    return Boolean(btn && !btn.disabled);
  });
  assert.equal(await postLineButton.isEnabled(), true);
  await postLineButton.click();

  await detail.locator(".kk-result[role='status']").waitFor({ state: "visible" });
  assert.match(await detail.locator(".kk-result[role='status']").innerText(), /計上しました。/);
  assert.match(await detail.innerText(), /起こした仕訳/);
  assert.match(await detail.innerText(), /支払手数料/);

  assert.deepEqual(pageErrors, []);
  assert.equal(outsideRequests.length, 0, `Unexpected outside requests: ${outsideRequests.join(", ")}`);
});

test("mounts ontology-derived semantic projection panel, executes actions, and enforces human approval cards", async (t) => {
  const { page, outsideRequests, pageErrors } = await openApp(t);

  const panel = page.locator("#kaikei-semantic-panel");
  await panel.waitFor({ state: "visible" });
  assert.equal(await panel.getAttribute("data-ontology"), "itonami-kaikei");
  assert.equal(await panel.getAttribute("data-screen"), "kaikei.ledger");

  // Account creation and ledger reset are disabled until a ledger exists
  const accountFieldset = panel.locator('fieldset[data-action="kaikei.account.create"]');
  const resetFieldset = panel.locator('fieldset[data-action="kaikei.ledger.reset"]');
  assert.equal(await accountFieldset.locator('[data-submit="kaikei.account.create"]').isDisabled(), true);
  assert.equal(await resetFieldset.locator('[data-submit="kaikei.ledger.reset"]').isDisabled(), true);
  assert.equal(await resetFieldset.getAttribute("data-confirm-mode"), "card+reauth");

  // Dry-run and apply Create Kaikei Ledger through the semantic panel
  const ledgerFieldset = panel.locator('fieldset[data-action="kaikei.ledger.create"]');
  await ledgerFieldset.locator('[data-param="ledgerId"]').fill("ledger-ui-2025");
  await ledgerFieldset.locator('[data-param="fiscalYear"]').fill("2025");
  await ledgerFieldset.locator('[data-param="entityName"]').fill("合成株式会社");
  await ledgerFieldset.locator('[data-validate="kaikei.ledger.create"]').click();
  assert.match(await panel.locator("[data-action-status]").innerText(), /Dry-run 検証に成功/);
  assert.equal(await panel.locator('[data-object-list="KaikeiLedger"]').count(), 0);

  await ledgerFieldset.locator('[data-submit="kaikei.ledger.create"]').click();
  await panel.locator('[data-object-list="KaikeiLedger"]').waitFor({ state: "visible" });
  assert.match(await panel.locator('[data-object-list="KaikeiLedger"]').innerText(), /合成株式会社/);
  assert.equal(await accountFieldset.locator('[data-submit="kaikei.account.create"]').isDisabled(), false);

  // Create an account using ontology-derived oneOf options (ACCOUNT_CLASSES + debit/credit)
  await accountFieldset.locator('[data-param="accountId"]').fill("acct-cash");
  await accountFieldset.locator('[data-param="code"]').fill("101");
  await accountFieldset.locator('[data-param="nameJa"]').fill("現金");
  await accountFieldset.locator('[data-param="category"]').selectOption("current-asset");
  await accountFieldset.locator('[data-param="normalSide"]').selectOption("debit");
  await accountFieldset.locator('[data-submit="kaikei.account.create"]').click();
  await panel.locator('[data-object-list="KaikeiAccount"]').waitFor({ state: "visible" });
  assert.match(await panel.locator('[data-object-list="KaikeiAccount"]').innerText(), /101 現金/);

  // Switch to journal screen, verify forbidden delete is disabled, post entry, then approve reversal via confirmation card
  await panel.locator('[data-screen-tab="kaikei.journal"]').click();
  assert.equal(await panel.getAttribute("data-screen"), "kaikei.journal");
  assert.equal(await panel.locator('[data-submit="kaikei.journal.delete"]').isDisabled(), true);

  const postFieldset = panel.locator('fieldset[data-action="kaikei.journal.post"]');
  await postFieldset.locator('[data-param="entryId"]').fill("je-ui-1");
  await postFieldset.locator('[data-param="entryDate"]').fill("2025-05-01");
  await postFieldset.locator('[data-param="description"]').fill("合成売上");
  await postFieldset.locator('[data-param="debitAccountId"]').fill("acct-cash");
  await postFieldset.locator('[data-param="creditAccountId"]').fill("acct-sales");
  await postFieldset.locator('[data-param="amountMinor"]').fill("11000");
  await postFieldset.locator('[data-submit="kaikei.journal.post"]').click();
  await panel.locator('[data-object-list="KaikeiJournalEntry"]').waitFor({ state: "visible" });

  // Trigger approval-gated reversal (confirmMode = "card") -> opens modal dialog -> human approves
  const reverseFieldset = panel.locator('fieldset[data-action="kaikei.journal.reverse"]');
  assert.equal(await reverseFieldset.locator('[data-submit="kaikei.journal.reverse"]').isDisabled(), false);
  await reverseFieldset.locator('[data-param="description"]').fill("訂正確認");
  await reverseFieldset.locator('[data-submit="kaikei.journal.reverse"]').click();

  const dialog = panel.locator("dialog.kk-semantic-confirmation");
  await dialog.waitFor({ state: "visible" });
  assert.equal(await dialog.getAttribute("data-confirm-mode"), "card");
  assert.match(await dialog.innerText(), /元仕訳は削除せず、反対仕訳を追記/);
  await dialog.locator('[data-decision="approve"]').click();
  await dialog.waitFor({ state: "hidden" });

  const journalText = await panel.locator('[data-object-list="KaikeiJournalEntry"]').innerText();
  assert.match(journalText, /je-ui-1[\s\S]*reversed/);
  assert.match(journalText, /je-ui-1-rev[\s\S]*reversal/);
  assert.match(await panel.locator("[data-audit-list]").innerText(), /approvedBy=browser-operator/);

  assert.deepEqual(pageErrors, []);
  assert.equal(outsideRequests.length, 0, `Unexpected outside requests: ${outsideRequests.join(", ")}`);
});

// The shared contract for cards that confirm something irreversible (AWAI-4152,
// gamen-sekkei docs/design-principles.md 3.1): focus starts on the safe button,
// Escape cancels, focus returns to the button that opened the card, and a failed
// save keeps the data and the card.
const focused = (page: Page) => page.evaluate(() => {
  const el = document.activeElement as HTMLElement | null;
  return el === document.body ? "BODY"
    : el?.dataset.confirmCancel ? `cancel:${el.dataset.confirmCancel}`
      : el?.dataset.confirmTrigger ? `trigger:${el.dataset.confirmTrigger}`
        : el?.dataset.focusHome ? `home:${el.dataset.focusHome}`
          : el?.dataset.decision ?? el?.dataset.submit ?? el?.textContent?.trim() ?? "";
});
async function waitFocus(page: Page, expected: string) {
  for (let i = 0; i < 40 && (await focused(page)) !== expected; i++) await page.waitForTimeout(50);
  assert.equal(await focused(page), expected);
}
/** From now on every write of the ledger fails; reading still works. */
const failWrites = (page: Page) => page.evaluate(() => {
  IDBObjectStore.prototype.put = () => { throw new Error("synthetic write failure"); };
});
async function openSampleInvoice(page: Page) {
  await page.locator(".kk-toolbar").getByRole("button", { name: "サンプルを読み込む" }).click();
  await page.locator(".kk-tabs").getByRole("button", { name: "請求書" }).click();
  await page.locator('[data-focus-home="invoice"]').waitFor({ state: "visible" });
  await page.getByRole("button", { name: /^INV-|^請求書 / }).first().click();
  await page.locator('[data-confirm-trigger="invoice"]').waitFor({ state: "visible" });
}

test("the clear card starts on cancel, and cancel and Escape return to its button", async (t) => {
  const { page, pageErrors } = await openApp(t);
  await page.locator(".kk-toolbar").getByRole("button", { name: "サンプルを読み込む" }).click();
  const trigger = page.locator('[data-confirm-trigger="clear"]');
  await page.locator("#kk-tb-heading").waitFor({ state: "visible" });
  for (const close of ["Escape", "Enter"]) {
    await trigger.focus();
    await page.keyboard.press("Enter");
    await waitFocus(page, "cancel:clear");
    await page.keyboard.press(close);
    await waitFocus(page, "trigger:clear");
    assert.equal(await page.locator('[data-confirm="clear"]').count(), 0);
  }
  assert.ok((await page.locator("section[aria-labelledby='kk-tb-heading'] tbody tr").count()) >= 10);

  await trigger.click();
  await page.locator('[data-confirm="clear"]').getByRole("button", { name: "本当にすべて消去する" }).click();
  await page.locator(".kk-empty h2").waitFor({ state: "visible" });
  await page.waitForFunction(() => document.activeElement !== document.body);
  assert.deepEqual(pageErrors, []);
});

test("a clear that cannot be saved keeps the ledger and the card", async (t) => {
  const { page } = await openApp(t);
  await page.locator(".kk-toolbar").getByRole("button", { name: "サンプルを読み込む" }).click();
  const rows = page.locator("section[aria-labelledby='kk-tb-heading'] tbody tr");
  await rows.first().waitFor({ state: "visible" });
  const before = await rows.count();
  await failWrites(page);
  await page.locator('[data-confirm-trigger="clear"]').click();
  await page.locator('[data-confirm="clear"]').getByRole("button", { name: "本当にすべて消去する" }).click();
  await page.getByRole("alert").filter({ hasText: "保存できませんでした" }).waitFor({ state: "visible" });
  await waitFocus(page, "cancel:clear");
  assert.equal(await rows.count(), before);
  await page.keyboard.press("Escape");
  await waitFocus(page, "trigger:clear");
  await page.reload();
  await rows.first().waitFor({ state: "visible", timeout: 20_000 });
  assert.equal(await rows.count(), before);
});

test("an invoice is gone only after the save; a failed save keeps it and the card", async (t) => {
  const { page, pageErrors } = await openApp(t);
  await openSampleInvoice(page);
  const trigger = page.locator('[data-confirm-trigger="invoice"]');
  const card = page.locator('[data-confirm="invoice"]');
  await trigger.click();
  await waitFocus(page, "cancel:invoice");
  await page.keyboard.press("Escape");
  await waitFocus(page, "trigger:invoice");

  await page.evaluate(() => {
    const real = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function () {
      IDBObjectStore.prototype.put = real;
      throw new Error("synthetic write failure");
    };
  });
  await trigger.click();
  await card.getByRole("button", { name: "本当に消す" }).click();
  await page.getByRole("alert").filter({ hasText: "保存できませんでした" }).waitFor({ state: "visible" });
  await waitFocus(page, "cancel:invoice");
  assert.equal(await card.count(), 1);

  // The next try can be saved.
  await card.getByRole("button", { name: "本当に消す" }).click();
  await trigger.waitFor({ state: "detached" });
  await waitFocus(page, "home:invoice");
  assert.equal(await page.getByRole("alert").filter({ hasText: "保存できませんでした" }).count(), 0);
  assert.deepEqual(pageErrors, []);
});

test("the semantic approval dialog returns focus to the button that opened it", async (t) => {
  const { page, pageErrors } = await openApp(t);
  const panel = page.locator("#kaikei-semantic-panel");
  const ledger = panel.locator('fieldset[data-action="kaikei.ledger.create"]');
  await ledger.locator('[data-param="ledgerId"]').fill("ledger-focus");
  await ledger.locator('[data-param="fiscalYear"]').fill("2025");
  await ledger.locator('[data-param="entityName"]').fill("合成株式会社");
  await ledger.locator('[data-submit="kaikei.ledger.create"]').click();
  await panel.locator('[data-object-list="KaikeiLedger"]').waitFor({ state: "visible" });
  await panel.locator('[data-submit="kaikei.ledger.reset"]').click();
  await waitFocus(page, "cancel");
  await page.keyboard.press("Escape");
  // The browser restores focus before the app replaces the panel, so wait for that first.
  await panel.locator("dialog").waitFor({ state: "detached" });
  await waitFocus(page, "kaikei.ledger.reset");
  assert.match(await panel.locator('[data-object-list="KaikeiLedger"]').innerText(), /合成株式会社/);
  assert.deepEqual(pageErrors, []);
});
