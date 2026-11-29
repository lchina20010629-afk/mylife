import type { DiaryCipher } from "@/lib/journal";

export const DIARY_MIN_ITERATIONS = 210_000;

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

export async function decryptDiaryPayload(cipher: DiaryCipher, password: string) {
  if (!password) throw new Error("缺少口令");
  if (cipher.version !== 1 || cipher.kdf !== "pbkdf2-sha256") throw new Error("不认识的加密方式");
  if (!Number.isInteger(cipher.iterations) || cipher.iterations < DIARY_MIN_ITERATIONS) throw new Error("加密强度不够");
  const salt = base64ToBytes(cipher.salt);
  const iv = base64ToBytes(cipher.iv);
  const data = base64ToBytes(cipher.ciphertext);
  if (salt.byteLength < 16 || iv.byteLength !== 12 || data.byteLength < 16) throw new Error("加密字段不完整");
  const cacheKey = `${cipher.iterations}\n${cipher.salt}\n${password}`;
  let key = derivedKeys.get(cacheKey);
  if (!key) {
    const material = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveKey"]);
    key = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: cipher.iterations, hash: "SHA-256" },
      material,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"],
    );
    derivedKeys.set(cacheKey, key);
  }
  let plain: ArrayBuffer;
  try {
    plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
  } catch {
    throw new Error("口令不对，或文件已损坏");
  }
  const parsed: unknown = JSON.parse(decoder.decode(plain));
  if (!parsed || typeof parsed !== "object") throw new Error("日记内容无法读取");
  const record = parsed as { title?: unknown; body?: unknown };
  if (typeof record.title !== "string" || typeof record.body !== "string") throw new Error("日记内容无法读取");
  return { title: record.title, body: record.body };
}
