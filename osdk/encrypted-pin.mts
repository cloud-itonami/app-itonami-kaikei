// Kaikei's encrypted pins on yataverse.com come from the shared layer in cloud-itonami/itonami-lib
// (@itonami/series-app/osdk-host): the whole snapshot sealed again under an HKDF pack key, one
// DAG-CBOR block in a CARv1, uploaded through the canonical broker (yataverse.store / awai.fs).
export {
  PACK_CAPABILITY,
  PACK_LIMIT,
  PACK_PATH,
  PACK_PROFILE,
  PACK_SERVICE,
  YATAVERSE_ORIGIN,
  createPackClient,
  createSnapshotPinner,
  openSnapshotPack,
  packOperations,
  sealSnapshotPack,
  type Broker,
  type BrokerSelector,
} from "@itonami/series-app/osdk-host";
