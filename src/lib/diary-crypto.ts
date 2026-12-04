import type { DiaryCipher } from "@/lib/journal";

export const DIARY_MIN_ITERATIONS = 210_000;

export const DIARY_ASSET_MIMES = ["image/jpeg", "image/png", "image/webp"] as const;

export type DiaryAssetMime = (typeof DIARY_ASSET_MIMES)[number];

export type DiaryAssetCipher = {
  version: 1;
  kdf: "pbkdf2-sha256";
  iterations: number;
  salt: string;
  iv: string;
  mime: DiaryAssetMime;
  ciphertext: string;
};

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const derivedKeys = new Map<string, CryptoKey>();

export function clearDiaryKeyCache() {
  derivedKeys.clear();
}

function base64ToBytes(value: string) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

function isAssetMime(value: string): value is DiaryAssetMime {
  return (DIARY_ASSET_MIMES as readonly string[]).includes(value);
}

async function openCipher(input: {
  password: string;
  version: number;
  kdf: string;
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
}) {
  if (!input.password) throw new Error("缺少口令");
  if (input.version !== 1 || input.kdf !== "pbkdf2-sha256") throw new Error("不认识的加密方式");
  if (!Number.isInteger(input.iterations) || input.iterations < DIARY_MIN_ITERATIONS) throw new Error("加密强度不够");
  const salt = base64ToBytes(input.salt);
  const iv = base64ToBytes(input.iv);
  const data = base64ToBytes(input.ciphertext);
  if (salt.byteLength < 16 || iv.byteLength !== 12 || data.byteLength < 16) throw new Error("加密字段不完整");
  const cacheKey = `${input.iterations}\n${input.salt}\n${input.password}`;
  let key = derivedKeys.get(cacheKey);
  if (!key) {
    const material = await crypto.subtle.importKey("raw", encoder.encode(input.password), "PBKDF2", false, ["deriveKey"]);
    key = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: input.iterations, hash: "SHA-256" },
      material,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"],
    );
    derivedKeys.set(cacheKey, key);
  }
  try {
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
    return new Uint8Array(plain);
  } catch {
    throw new Error("口令不对，或文件已损坏");
  }
}

export async function decryptDiaryPayload(cipher: DiaryCipher, password: string) {
  const plain = await openCipher({ password, ...cipher });
  const parsed: unknown = JSON.parse(decoder.decode(plain));
  if (!parsed || typeof parsed !== "object") throw new Error("日记内容无法读取");
  const record = parsed as { title?: unknown; body?: unknown };
  if (typeof record.title !== "string" || typeof record.body !== "string") throw new Error("日记内容无法读取");
  return { title: record.title, body: record.body };
}

export async function decryptDiaryAsset(asset: DiaryAssetCipher, password: string) {
  if (!isAssetMime(asset.mime)) throw new Error("不认识的图片类型");
  const plain = await openCipher({ password, ...asset });
  const copy = new Uint8Array(plain.byteLength);
  copy.set(plain);
  return new Blob([copy.buffer], { type: asset.mime });
}
