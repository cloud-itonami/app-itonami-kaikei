// Kaikei's on-device Foundry v2 host. The host itself is the shared one in cloud-itonami/itonami-lib
// (@itonami/series-app/osdk-host, pinned by commit SHA in package.json); this file only binds it to
// Kaikei's compiled ontology and keeps the names the rest of Kaikei imports.

import { readFileSync } from "node:fs";
import {
  InProcessFoundryHost as SharedFoundryHost,
  ontologyRidOf,
  parseOntologyIr,
  type InProcessHostOptions as SharedHostOptions,
  type ParsedModel,
} from "@itonami/series-app/osdk-host";

export {
  HOST_PROFILE_VERSION,
  InProcessFoundryError,
  VIRTUAL_ORIGIN,
  type AeadEnvelope,
  type CommittedEnvelopeEntry,
  type EncryptedSnapshot,
  type ParsedModel,
} from "@itonami/series-app/osdk-host";

export const KAIKEI_ONTOLOGY_ID = "itonami-kaikei";
export const KAIKEI_ONTOLOGY_RID = ontologyRidOf(KAIKEI_ONTOLOGY_ID);

export function loadCompiledKaikeiModel(): ParsedModel {
  return parseOntologyIr(readFileSync(new URL("./ontology.json", import.meta.url), "utf8"), { id: KAIKEI_ONTOLOGY_ID, displayName: "Kaikei" });
}

export type InProcessHostOptions = Omit<SharedHostOptions, "model" | "guard">;

export class InProcessFoundryHost extends SharedFoundryHost {
  constructor(options: InProcessHostOptions = {}) {
    super({
      ...options,
      model: loadCompiledKaikeiModel(),
      appScope: options.appScope ?? "app-itonami-kaikei",
      storeId: options.storeId ?? "kaikei-store-default",
    });
  }
}
