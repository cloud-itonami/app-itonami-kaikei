import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { after, before, test, type TestContext } from "node:test";
import { chromium, type Browser } from "playwright-core";
import { Site, origin } from "./october-site.mts";

// The ledger in october-ledger.json was written by the build of 2026-10-24
// that itonami.cloud served. A person who has one must find every entry and
// total unchanged, and must be able to save the old ledger before and after
// the first change, because their browser's ledger cannot be rolled back.
const dist = new URL("../out/site/", import.meta.url);
const key = "itonami.kaikei.v1";
const copyKey = `${key}.before-update`;
const fixture = JSON.parse(await readFile(new URL("./fixtures/october-ledger.json", import.meta.url), "utf8")) as {
  state: Record<string, string>; readout: Record<string, unknown>;
};
const october = fixture.state[key]!;
let browser: Browser | undefined;

before(async () => {
  assert.ok(existsSync(new URL("index.html", dist)), "Run pnpm run build before the browser tests");
  browser = await chromium.launch(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : { channel: "chrome" });
});
after(async () => { await browser?.close(); });

async function openWith(t: TestContext, where: "indexeddb" | "localstorage" | "nothing", text = october): Promise<Site> {
  assert.ok(browser);
  const context = await browser.newContext({ locale: "ja-JP", timezoneId: "Asia/Tokyo", acceptDownloads: true });
  t.after(() => context.close());
  const site = await Site.open(context, dist);
  await site.page.goto(`${origin}/blank`);
  if (where === "localstorage") await site.page.evaluate(([k, v]) => localStorage.setItem(k!, v!), [key, text]);
  if (where === "indexeddb") {
    await site.page.evaluate(([k, v]) => new Promise<void>((resolve, reject) => {
      const open = indexedDB.open("itonami.kaikei", 2);
      open.onupgradeneeded = () => { open.result.createObjectStore("state"); open.result.createObjectStore("files"); };
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const tx = open.result.transaction("state", "readwrite");
        tx.objectStore("state").put(v, k);
        tx.oncomplete = () => { open.result.close(); resolve(); };
      };
    }), [key, text]);
  }
  await site.load();
  return site;
}

const offer = (site: Site) => site.page.locator("[data-old-ledger]");
async function save(site: Site, name: RegExp): Promise<string> {
  const [download] = await Promise.all([site.page.waitForEvent("download"), offer(site).getByRole("button", { name }).click()]);
  return readFile(await download.path(), "utf8");
}
async function stateWhen(site: Site, ready: (state: Record<string, unknown>) => boolean): Promise<Record<string, unknown>> {
  for (let i = 0; i < 100; i += 1) {
    const { state } = await site.stored();
    if (ready(state)) return state;
    await site.page.waitForTimeout(50);
  }
  throw new Error("the ledger was not saved in 5 s");
}
const clean = (site: Site) => assert.deepEqual([site.errors, site.outside], [[], []]);

/** The current export says of every tax rate whether it is the reduced one. */
function exported(text: unknown): unknown {
  return JSON.parse(String(text), (name, value) => (name === "reduced" && value === false ? undefined : value));
}

test("an October ledger opens with every entry and total unchanged", async (t) => {
  const site = await openWith(t, "indexeddb");
  const now = await site.readout();
  const { exportJson, ...rest } = now;
  const { exportJson: exportThen, ...then } = fixture.readout;
  assert.ok((then.entries as string[]).length > 15);
  assert.deepEqual(rest, then);
  assert.deepEqual(exported(exportJson), exported(exportThen));
  // Opening alone writes nothing.
  assert.deepEqual((await site.stored()).state, { [key]: october });
  clean(site);
});

test("a change keeps the October entries, and keeps the old ledger as it was", async (t) => {
  const site = await openWith(t, "indexeddb");
  assert.equal(await offer(site).getAttribute("data-old-ledger"), "unchanged");
  assert.equal(await save(site, /EDN/), october);
  assert.equal(await offer(site).getByRole("button", { name: /消す/ }).count(), 0, "nothing to remove before a copy exists");

  const before = fixture.readout.entries as string[];
  await site.dispatch(`[:unpost-invoice "i3"]`);
  await stateWhen(site, (state) => state[copyKey] !== undefined);
  const entries = (await site.readout()).entries as string[];
  assert.equal(entries.length, before.length + 1, "taking back adds a reversal and removes nothing");
  assert.equal(entries.filter((entry) => before.includes(entry)).length, before.length - 1, "only the taken-back entry gets a mark");

  await site.dispatch(`[:set-fy-start "1"]`);
  const state = await stateWhen(site, (s) => s[`${key}.revision`] === 2);
  assert.equal(state[copyKey], october, "a second change leaves the copy alone");

  await site.load();
  assert.equal(await offer(site).getAttribute("data-old-ledger"), "kept");
  assert.equal(await save(site, /EDN/), october);
  assert.deepEqual(exported(await save(site, /JSON/)), exported(fixture.readout.exportJson));

  await offer(site).getByRole("button", { name: /消す/ }).click();
  await offer(site).waitFor({ state: "detached" });
  const left = (await site.stored()).state;
  assert.equal(left[copyKey], undefined);
  assert.equal(left[key], state[key], "removing the copy leaves the ledger");
  await site.load();
  assert.equal(await offer(site).count(), 0);
  clean(site);
});

test("deleting as the first change also keeps the old ledger", async (t) => {
  const site = await openWith(t, "indexeddb");
  await site.dispatch(`[:delete-invoice "i7"]`);
  const state = await stateWhen(site, (s) => s[`${key}.revision`] === 1);
  assert.equal(state[copyKey], october);
  await site.page.locator('[data-old-ledger="kept"]').waitFor();
  clean(site);
});

test("a ledger still in localStorage is offered and kept in the same way", async (t) => {
  const site = await openWith(t, "localstorage");
  assert.deepEqual((await site.readout()).entries, fixture.readout.entries);
  assert.equal(await save(site, /EDN/), october);
  await site.dispatch(`[:set-fy-start "1"]`);
  assert.equal((await stateWhen(site, (s) => s[key] !== undefined))[copyKey], october);
  clean(site);
});

test("clearing everything removes the old ledger too", async (t) => {
  const site = await openWith(t, "indexeddb");
  await site.dispatch(`[:set-fy-start "1"]`);
  await stateWhen(site, (s) => s[copyKey] !== undefined);
  await site.dispatch("[:clear-all]");
  const state = await stateWhen(site, (s) => s[key] === undefined);
  assert.equal(state[copyKey], undefined);
  await offer(site).waitFor({ state: "detached" });
  await site.dispatch("[:load-sample]");
  assert.equal((await stateWhen(site, (s) => s[key] !== undefined))[copyKey], undefined);
  assert.equal(await offer(site).count(), 0);
  clean(site);
});

test("a new or empty ledger gets no offer", async (t) => {
  for (const [where, text] of [["nothing", ""], ["indexeddb", "{:data {:accounts {} :entries [] :next-id 1}, :settings {:fy-start 4}}"]] as const) {
    const site = await openWith(t, where, text);
    assert.equal(await offer(site).count(), 0);
    await site.dispatch("[:load-sample]");
    assert.equal((await stateWhen(site, (s) => s[`${key}.revision`] === 1))[copyKey], undefined);
    assert.equal(await offer(site).count(), 0);
    clean(site);
  }
});
