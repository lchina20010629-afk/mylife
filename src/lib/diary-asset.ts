import { readFile } from "node:fs/promises";
import path from "node:path";
import { isDayKey } from "@/lib/dates";
import { DIARY_ASSET_NAME } from "@/lib/diary-asset-ref";
import { DIARY_ASSET_MIMES, type DiaryAssetCipher, type DiaryAssetMime } from "@/lib/diary-crypto";

export function diaryAssetsRoot() {
  return path.join(process.cwd(), "content", "diary", "assets");
}

export function diaryAssetFile(date: string, name: string, assetsRoot = diaryAssetsRoot()) {
  if (!isDayKey(date) || !DIARY_ASSET_NAME.test(name)) return null;
  const root = path.resolve(assetsRoot);
  const file = path.resolve(root, date, `${name}.json`);
  const relative = path.relative(root, file);
  if (relative.startsWith("..") || path.isAbsolute(relative)) return null;
  return file;
}

function isMime(value: unknown): value is DiaryAssetMime {
  return typeof value === "string" && (DIARY_ASSET_MIMES as readonly string[]).includes(value);
}

export function parseDiaryAssetJson(text: string): DiaryAssetCipher | null {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object") return null;
  const record = value as Partial<DiaryAssetCipher>;
  const iterations = record.iterations;
  if (record.version !== 1 || record.kdf !== "pbkdf2-sha256") return null;
  if (typeof iterations !== "number" || !Number.isInteger(iterations)) return null;
  if (typeof record.salt !== "string" || typeof record.iv !== "string") return null;
  if (typeof record.ciphertext !== "string" || !/^[A-Za-z0-9+/]+={0,2}$/.test(record.ciphertext)) return null;
  if (!isMime(record.mime)) return null;
  return {
    version: 1,
    kdf: "pbkdf2-sha256",
    iterations,
    salt: record.salt,
    iv: record.iv,
    mime: record.mime,
    ciphertext: record.ciphertext,
  };
}

export async function loadDiaryAsset(date: string, name: string, assetsRoot = diaryAssetsRoot()) {
  const file = diaryAssetFile(date, name, assetsRoot);
  if (!file) return null;
  try {
    return parseDiaryAssetJson(await readFile(file, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
