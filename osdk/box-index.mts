// Decoded CSV only. No network access, URL resolution, or inference from filenames.
// Field vocabulary: https://biz.moneyforward.com/support/box/news/new-feature/20260826.html
import { records, refuse, isoDay } from "./mf-legacy.mts";

export const boxFields = Object.freeze([
  "授受区分","書類種別","電子帳簿保存法","電帳法区分","取引日","取引先","取引先適格事業者番号",
  "金額","メモ","ファイル名","ファイルサイズ","アップロード元","アップロード日","アップロード者",
  "ファイルID","ファイルURL","タイムスタンプ","未確定",
] as const);
export type BoxItem = {
  id: string; name: string; day: string | null; partner: string; yen: number | null;
  byteCount: number | null; uncertain: boolean; fields: string[];
};

function day(raw: string) {
  const parts = /^(\d{4})([-/])(\d{1,2})\2(\d{1,2})$/u.exec(raw);
  if (!parts) return null;
  try { return isoDay([parts[1], parts[3].padStart(2,"0"), parts[4].padStart(2,"0")].join("-")); }
  catch { return null; }
}
function whole(raw: string) {
  if (!/^(?:\d+|[1-9]\d{0,2}(?:,\d{3})+)$/u.test(raw)) return null;
  const n = Number(raw.replaceAll(",", ""));
  return Number.isSafeInteger(n) ? n : null;
}
export function readBoxIndex(csv: string) {
  const it = records(csv);
  const columns = it.next().value ?? refuse("box-header");
  if (columns.length !== boxFields.length || boxFields.some(k => !columns.includes(k))) refuse("box-header");
  const items = new Map<string, BoxItem>();
  for (const fields of it) {
    if (fields.length !== columns.length || items.size >= 10000) refuse("box-row");
    const get = (k: typeof boxFields[number]) => fields[columns.indexOf(k)];
    const id = get("ファイルID"), name = get("ファイル名");
    if (!id.trim() || id !== id.trim() || /[\p{Cc}\p{Cf}]/u.test(id) || !name.trim()) refuse("box-identity");
    if (items.has(id)) refuse("box-duplicate-id");
    const size = get("ファイルサイズ").replace(/\s*(?:B|bytes?|バイト)$/iu, "");
    items.set(id, { id, name, day: day(get("取引日")), partner: get("取引先"),
      yen: whole(get("金額")), byteCount: whole(size), uncertain: get("未確定") !== "", fields });
  }
  if (!items.size) refuse("box-empty");
  return { columns, items };
}

// Inventory drift is about the listed metadata, not proof of altered bytes.
export function diffBoxIndex(previous: string, current: string) {
  const a = readBoxIndex(previous), b = readBoxIndex(current);
  const added = [], missing = [], changed = [];
  for (const [id,next] of b.items) {
    const prior = a.items.get(id);
    if (!prior) added.push(id);
    else if (a.columns.some((k,i) => prior.fields[i] !== next.fields[b.columns.indexOf(k)])) changed.push(id);
  }
  for (const id of a.items.keys()) if (!b.items.has(id)) missing.push(id);
  return { added, missing, changed };
}
