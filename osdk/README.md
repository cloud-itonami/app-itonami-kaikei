# itonami-kaikei-ontology

Palantir OSDK (`@osdk/maker@0.94.0` / `@osdk/generator@2.95.0` / `@osdk/client@2.95.0`, `.mts` + `pnpm`) ontology and `AWAI-4003` addendum v0.2 in-process Foundry v2 engine for `cloud-itonami/app-itonami-kaikei`.

- **Yataverse Registry ID**: `itonami-kaikei`
- **Ontology RID**: `ri.ontology.yataverse.ontology.itonami-kaikei`
- **Source Folder (under `~/github/workspaces`)**: `kanji/itonami-kaikei-ontology`

## Implemented Standards & Guarantees
- **AWAI-4171 (ZB6-033 / ZB6-035 / ZB6-036)**: Zero destructive delete actions in `ontology.mts`; `deletePostedEntry` fails closed (`POSTED_ENTRY_DELETE_FORBIDDEN`) and appends a rejected audit row; reversals append an opposing `KaikeiJournalEntry` after human approval (`card`); statutory exports fail closed if `maskCounterparties` is requested.
- **AWAI-4151 / AWAI-4152**: `resetLedgerWorkspace` requires human `card+reauth` and retains `KaikeiAuditRecord`, `KaikeiTaxFilingDraft`, and `KaikeiEvidenceDocument` (explicitly preserving missing-original markers).
- **AWAI-4076 (PR #23)**: Fiscal-year isolation (2025 vs 2026), `maker !== approver`, manual submission checklist, `autoSubmitProhibited: true`.
- **AWAI-4003 Addendum v0.2**: In-process Foundry v2 `fetchFn` over `https://local.itonami.invalid` with AES-256-GCM AEAD, strictly unique 96-bit nonces, host-bound AAD, canonical `cid:sha256` verification, anti-rollback anchor, and zero external network egress on the product path (`127.0.0.1:8788` loopback strictly limited to `syntheticConformanceOnly: true`).

## Encrypted pins on yataverse.com (`encrypted-pin.mts`)
Since 2026-12-06 the host (`in-process-foundry.mts`) and the pin layer (`encrypted-pin.mts`) are thin bindings to the shared `@itonami/series-app/osdk-host` from cloud-itonami/itonami-lib, pinned by commit SHA in `package.json`. The shared host runs in a WebView too, enforces the ontology's closed value lists, and keeps decrypted rows in memory; a tampered durable entry is refused when the store is restored. `vendor/yataverse/` stays as the test reference.

The Foundry v2 API stays on the device (Jun, 2026-12-06). `createSnapshotPinner(host, storeKey, { broker })` seals the host's whole `EncryptedSnapshot` again (AES-256-GCM under an HKDF-derived pack key bound to app scope, store id and ontology RID), wraps it as one DAG-CBOR block (CIDv1, the pack root) in a CARv1, and uploads it with yataverse's Drive pack client to `https://yataverse.com/awai-drive/v1/packs/<sha256>` through the canonical broker (`yataverse.store` / `awai.fs` `upload` and `download`, `each-operation` consent; `packOperations()` gives the descriptor entries). The per-row snapshot keeps object types and primary keys in clear; the pack does not. `restore(packId, anchor)` verifies digest, CID, AEAD and store binding, and the host refuses a commit older than the anchor. `vendor/yataverse/` holds byte-identical copies of yataverse's `car`, `cid`, `dag-cbor`, `drive-packs` and `bounded-response` at the commit in `PROVENANCE.json` (checked by the test).

## Commands (`21mbp`, Node 24 + pnpm)
```sh
PATH="/opt/homebrew/opt/node@24/bin:$HOME/.local/bin:$PATH" pnpm run generate:sdk
PATH="/opt/homebrew/opt/node@24/bin:$HOME/.local/bin:$PATH" pnpm run check
```

## Spec ⇔ implementation conformance

`kaikei-rules.mts` states the accounting rules the OSDK domain engine enforces
(account classes and their normal side, consumption-tax rate by date and kind,
qualified-invoice registration number format, input-tax deduction percent,
journal amount validity). `conformance/conformance.test.mts` runs the same
inputs through `src/kaikei/core.cljk` (via `conformance/extract.cljs` under
nbb, no kbb engine) and fails when the two answer differently, or when the
ontology's `create-kaikei-account` enum drifts from `kaikei.core/classes`.

```sh
pnpm run check:conformance
```
