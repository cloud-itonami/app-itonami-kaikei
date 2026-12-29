// Shared manifest schema types for the Kaikei restricted-wasm-v1 kernel
// (AWAI-4770). Kept dependency-free so the browser-ready loader in
// osdk/kaikei-rules-wasm.mts can import constants and types without Node APIs.

export const WASM_SCHEMA = "kotoba.mcp-app.wasm-module.v1" as const;
export const WASM_PROFILE = "restricted-wasm-v1" as const;
export const WASM_TARGET = "wasm32-unknown-unknown" as const;
export const WASM_ARTIFACT_PATH = "wasm/kaikei-rules.wasm" as const;
export const APP_ID = "network.awai.kaikei" as const;
export const LEGACY_APP_IDS = ["network.itonami.kaikei"] as const;
export const UI_RESOURCE_URI = "ui://network.awai.kaikei/app" as const;
export const PARITY_SOURCE = "semantic/model/kaikei-rules.mts" as const;

export const KAIKEI_REQUIRED_EXPORTS = [
  "account_class_valid",
  "account_normal_side_ok",
  "aging_bucket",
  "amount_in_bounds",
  "approval_status_transition",
  "consumption_rate_bps",
  "days_between",
  "deduction_percent",
  "fiscal_year_match",
  "journal_amount_valid",
  "journal_entry_balanced",
  "journal_imbalance",
  "journal_line_flags",
  "journal_status_transition",
  "journal_totals_flags",
  "match_level",
  "next_sequence",
  "normal_sign",
  "payment_kind",
  "period_in_range",
  "registration_format_ok",
  "tax_for_base",
  "trial_balance_parity",
] as const;

export interface KaikeiWasmManifest {
  readonly schema: typeof WASM_SCHEMA;
  readonly appId: typeof APP_ID;
  readonly legacyAppIds?: readonly string[];
  readonly appVersion: string;
  readonly profile: typeof WASM_PROFILE;
  readonly target: typeof WASM_TARGET;
  readonly artifactPath: typeof WASM_ARTIFACT_PATH;
  readonly sha256: string;
  readonly byteLength: number;
  readonly imports: readonly string[];
  readonly exports: readonly string[];
  readonly budgets: { readonly maxBytes: number; readonly maxMemoryPages: number };
  readonly uiResourceUri: typeof UI_RESOURCE_URI;
  readonly paritySource: typeof PARITY_SOURCE;
}
