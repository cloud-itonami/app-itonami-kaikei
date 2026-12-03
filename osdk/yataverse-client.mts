import { execFileSync } from "node:child_process";
import { createClient } from "@osdk/client";
import type { Client } from "@osdk/client";
import {
  InProcessFoundryError,
  InProcessFoundryHost,
  KAIKEI_ONTOLOGY_ID,
  KAIKEI_ONTOLOGY_RID,
  VIRTUAL_ORIGIN,
  type InProcessHostOptions,
} from "./in-process-foundry.mts";

export const KEYCHAIN_SERVICE = "yataverse-osdk-loopback";

export type KaikeiOsdkMode = "in-process" | "yataverse-loopback";

export interface CreateKaikeiClientOptions {
  mode?: KaikeiOsdkMode;
  hostOptions?: InProcessHostOptions;
  loopbackUrl?: string;
  syntheticConformanceOnly?: boolean;
  tokenProvider?: () => Promise<string>;
  fetchImpl?: typeof fetch;
}

export type KaikeiClientHandle =
  | {
      mode: "in-process";
      ontologyId: string;
      ontologyRid: string;
      client: Client;
      host: InProcessFoundryHost;
    }
  | {
      mode: "yataverse-loopback";
      ontologyId: string;
      ontologyRid: string;
      baseUrl: string;
      client: Client;
    };

export function isLoopbackUrl(raw: string): URL | undefined {
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
    if (url.hostname !== "127.0.0.1" && url.hostname !== "localhost") return undefined;
    if (url.username || url.password) return undefined;
    return url;
  } catch {
    return undefined;
  }
}

function readLoopbackKeychainToken(port: string): string {
  const fromEnv = process.env.YATAVERSE_OSDK_TOKEN?.trim();
  if (fromEnv) return fromEnv;
  try {
    const token = execFileSync(
      "/usr/bin/security",
      ["find-generic-password", "-s", KEYCHAIN_SERVICE, "-a", `127.0.0.1:${port}`, "-w"],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 5_000 },
    ).trim();
    if (token) return token;
  } catch {
    // Fall through to fail-closed error below.
  }
  throw new InProcessFoundryError("NO_LOOPBACK_TOKEN", `Missing token for ${KEYCHAIN_SERVICE}/127.0.0.1:${port}`, 401);
}

/**
 * Create an official `@osdk/client` handle for Kaikei.
 * Product path uses `in-process` (AWAI-4003 addendum v0.2, zero external network).
 * `yataverse-loopback` is strictly limited to synthetic conformance against 127.0.0.1:8788.
 */
export async function createKaikeiOsdkClient(options: CreateKaikeiClientOptions = {}): Promise<KaikeiClientHandle> {
  const mode = options.mode ?? "in-process";
  if (mode === "in-process") {
    const host = new InProcessFoundryHost(options.hostOptions);
    const client = createClient(
      VIRTUAL_ORIGIN,
      KAIKEI_ONTOLOGY_RID,
      async () => "in-process-local-session",
      { logger: undefined },
      host.fetchFn,
    );
    return {
      mode: "in-process",
      ontologyId: KAIKEI_ONTOLOGY_ID,
      ontologyRid: KAIKEI_ONTOLOGY_RID,
      client,
      host,
    };
  }

  if (!options.syntheticConformanceOnly) {
    throw new InProcessFoundryError(
      "REAL_PII_ON_LOOPBACK_FORBIDDEN",
      "Yataverse loopback mode is strictly restricted to syntheticConformanceOnly=true (AWAI-4003 v0.2)",
      403,
    );
  }
  const rawUrl = (options.loopbackUrl ?? process.env.YATAVERSE_OSDK_URL ?? "http://127.0.0.1:8788").trim();
  const parsed = isLoopbackUrl(rawUrl);
  if (!parsed) {
    throw new InProcessFoundryError("NON_LOOPBACK_REFUSED", `Refusing non-loopback OSDK URL: ${rawUrl}`, 403);
  }
  const port = parsed.port || "8788";
  const baseUrl = `${parsed.protocol}//${parsed.host}/`;
  const getToken = options.tokenProvider ?? (async () => readLoopbackKeychainToken(port));
  const doFetch = options.fetchImpl ?? fetch;

  const listRes = await doFetch(`${baseUrl}api/v2/ontologies`, {
    headers: { authorization: `Bearer ${await getToken()}` },
    signal: AbortSignal.timeout(3_000),
  });
  if (!listRes.ok) {
    throw new InProcessFoundryError("LOOPBACK_UNREACHABLE", `Yataverse OSDK server returned HTTP ${listRes.status}`, 503);
  }
  const payload = (await listRes.json()) as { data?: Array<{ apiName: string; rid: string }> };
  const found = payload.data?.find((entry) => entry.apiName === KAIKEI_ONTOLOGY_ID);
  if (!found) {
    throw new InProcessFoundryError("ONTOLOGY_MISSING", `${KAIKEI_ONTOLOGY_ID} is not registered on ${baseUrl}`, 404);
  }

  const client = createClient(baseUrl, found.rid, getToken, { logger: undefined }, doFetch);
  return {
    mode: "yataverse-loopback",
    ontologyId: KAIKEI_ONTOLOGY_ID,
    ontologyRid: found.rid,
    baseUrl,
    client,
  };
}
