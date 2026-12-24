// Shared by the October compatibility test and the script that made its
// fixture: serve one of two builds at the same origin, so both use the same
// browser storage, and read the ledger through the code of whichever is open.
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import type { BrowserContext, Page } from "playwright-core";

export const origin = "http://localhost";
const types: Record<string, string> = {
  html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8",
  cljs: "text/plain; charset=utf-8", json: "application/json; charset=utf-8",
};

export class Site {
  readonly outside: string[] = [];
  readonly errors: string[] = [];
  readonly page: Page;
  dir: URL;
  private constructor(page: Page, dir: URL) {
    this.page = page;
    this.dir = dir;
  }

  static async open(context: BrowserContext, dir: URL): Promise<Site> {
    const site = new Site(await context.newPage(), dir);
    site.page.on("pageerror", (error) => site.errors.push(error.message));
    await site.page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) {
        site.outside.push(url.href);
        return route.abort();
      }
      if (url.pathname === "/blank") return route.fulfill({ status: 200, contentType: "text/html", body: "" });
      const file = new URL(url.pathname === "/" ? "index.html" : `.${url.pathname}`, site.dir);
      if (!file.href.startsWith(site.dir.href) || !existsSync(file)) return route.fulfill({ status: 404 });
      return route.fulfill({
        status: 200, body: await readFile(file),
        contentType: types[file.pathname.split(".").at(-1) ?? ""] ?? "application/octet-stream",
      });
    });
    return site;
  }

  async load(): Promise<void> {
    await this.page.goto(`${origin}/`);
    await this.page.locator(".kk-toolbar").waitFor({ state: "visible", timeout: 20_000 });
    await this.page.waitForFunction(() => !document.body.innerText.includes("読み込んでいます"));
  }

  run(code: string): Promise<string> {
    return this.page.evaluate((c) => String((globalThis as unknown as {
      scittle: { core: { eval_string(c: string): unknown } };
    }).scittle.core.eval_string(c)), code);
  }

  async dispatch(...events: string[]): Promise<void> {
    for (const event of events) await this.run(`(do (re-frame.core/dispatch-sync ${event}) nil)`);
  }

  /** Every value of the `state` store, and the keys of the original files. */
  stored(): Promise<{ state: Record<string, unknown>; files: string[] }> {
    return this.page.evaluate(() => new Promise((resolve, reject) => {
      const open = indexedDB.open("itonami.kaikei", 2);
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const tx = open.result.transaction(["state", "files"]);
        const state = tx.objectStore("state");
        const [keys, values, files] = [state.getAllKeys(), state.getAll(), tx.objectStore("files").getAllKeys()];
        tx.oncomplete = () => {
          open.result.close();
          resolve({
            state: Object.fromEntries(keys.result.map((k, i) => [String(k), values.result[i]])),
            files: files.result.map(String),
          });
        };
      };
    }));
  }

  /** What a person sees of the ledger, computed by the open build. */
  async readout(): Promise<Record<string, unknown>> {
    const names = {
      entries: "(mapv pr-str (:entries d))",
      invoices: "(mapv (fn [i] (pr-str [i (some? (kaikei.invoice/posted-entry d (:id i)))])) (:invoices d))",
      lines: "(let [f (kaikei.statement/status-fn d)] (mapv (fn [l] (pr-str [l (f l)])) (:statement-lines d)))",
      rest: "(pr-str (into (sorted-map) (dissoc d :entries :invoices :statement-lines)))",
      reports: `(let [[a b] (kaikei.core/date-range d)
                      years (kaikei.core/fiscal-years d 4)]
                  (into {} (for [p (cons {:from a :to b} years)]
                             [(str (:from p) "/" (:to p))
                              (pr-str (dissoc (kaikei.view/derive d (select-keys p [:from :to])) :period))])))`,
      exportJson: `(.decode (js/TextDecoder.) (:bytes (kaikei.export/export d "kaikei-json" {})))`,
      settings: "(pr-str (select-keys (:ui @re-frame.db/app-db) [:fy-start :pl-style]))",
    };
    const code = Object.entries(names).map(([k, v]) => `"${k}" ${v}`).join(" ");
    return JSON.parse(await this.run(
      `(let [d (:data @re-frame.db/app-db)] (js/JSON.stringify (clj->js {${code}})))`)) as Record<string, unknown>;
  }
}
