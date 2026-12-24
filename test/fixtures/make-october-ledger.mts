// Make october-ledger.json: a ledger written by the build of 2026-10-24 that
// itonami.cloud/sites/app/kaikei served (this repository's 8e128c8), and what
// that build says about it. Synthetic data only.
//
//   node test/fixtures/make-october-ledger.mts <directory of that build>
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import { Site } from "../october-site.mts";

const october = pathToFileURL(`${process.argv[2]}/`);
const here = new URL("./", import.meta.url);
const browser = await chromium.launch(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : { channel: "chrome" });
const site = await Site.open(await browser.newContext({ locale: "ja-JP", timezoneId: "Asia/Tokyo" }), october);
await site.page.clock.setFixedTime(new Date("2026-10-24T03:00:00Z"));
await site.load();
await site.dispatch("[:load-sample]");
for (const name of ["mf.csv", "yayoi.csv", "mf-invoices.json", "freee-invoices.csv", "mufg-personal.csv", "mf-statement-sjis.csv", "paypay-bank.csv"]) {
  await site.page.evaluate(([bytes, file]) => Object.assign(globalThis, { importBytes: new Uint8Array(bytes as number[]), importName: file }),
    [[...await readFile(new URL(name, here))], name] as const);
  await site.dispatch(`[:run-import-bytes js/importBytes js/importName (str "sha256-of-" js/importName)]`);
}
await site.dispatch(
  "[:post-all-invoices]",
  // Taken back and posted again: the October build deletes the first entry.
  `[:unpost-invoice "i3"]`, `[:post-invoice "i3"]`, `[:unpost-invoice "i4"]`, `[:delete-invoice "i5"]`,
  "[:select-strong-statements]", "[:post-selected-statements]",
  `[:select-statement-line "l5"]`, `[:set-statement-form :account "地代家賃"]`, `[:post-statement-form "l5"]`,
  `[:exclude-statement-line "l8"]`,
  `[:set-fy-start "4"]`, "[:set-pl-style :us]",
);
await site.page.waitForTimeout(1_000);
const { state, files } = await site.stored();
const readout = await site.readout();
if (site.errors.length || site.outside.length) throw new Error(JSON.stringify([site.errors, site.outside]));
await writeFile(new URL("october-ledger.json", here), `${JSON.stringify({ state, files, readout }, null, 1)}\n`);
console.log(Object.keys(state), files, Object.entries(readout).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.length : typeof v}`).join(", "));
await browser.close();
