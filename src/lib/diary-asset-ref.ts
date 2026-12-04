import { isDayKey } from "@/lib/dates";

export const DIARY_ASSET_NAME = /^[a-z0-9][a-z0-9-]{0,63}$/;
const ASSET_SRC = /^diary-asset:(\d{4}-\d{2}-\d{2})\/([a-z0-9][a-z0-9-]{0,63})$/;

export function parseDiaryAssetSrc(src: string) {
  const match = ASSET_SRC.exec(src);
  if (!match || !isDayKey(match[1]) || !DIARY_ASSET_NAME.test(match[2])) return null;
  return { date: match[1], name: match[2] };
}
