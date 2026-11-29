const encoder = new TextEncoder();

function bytesToBase64Url(bytes: ArrayBuffer) {
  let binary = "";
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
}

export async function safeEqual(left: string, right: string) {
  const a = encoder.encode(left);
  const b = encoder.encode(right);
  if (a.byteLength !== b.byteLength) return false;
  let diff = 0;
  for (let index = 0; index < a.byteLength; index += 1) diff |= a[index] ^ b[index];
  return diff === 0;
}

async function hmac(payload: string, secret: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return bytesToBase64Url(signature);
}

const MONTH = 60 * 60 * 24 * 30;

export async function createSessionToken(secret: string) {
  if (!secret) return null;
  const expiresAt = Date.now() + MONTH * 1000;
  const payload = String(expiresAt);
  const signature = await hmac(payload, secret);
  if (!signature) return null;
  return `${payload}.${signature}`;
}

export async function verifySessionToken(token: string | undefined | null, secret: string) {
  if (!token || !secret) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expiresAt = Number(payload);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;
  const expected = await hmac(payload, secret);
  if (!expected) return false;
  return safeEqual(signature, expected);
}

const PASSWORD_SALT = "2eaba89bdabc11c1f8dc1d609e934dbd";
const PASSWORD_HASH = "d50a369357defebe520f679880d3584ecc558bc403a9e741d1b337711440fe12";
const PASSWORD_ITERATIONS = 120_000;

function hexToBytes(hex: string) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

function bytesToHex(bytes: Uint8Array) {
  return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function passwordMatches(password: string) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: hexToBytes(PASSWORD_SALT),
      iterations: PASSWORD_ITERATIONS,
      hash: "SHA-256",
    },
    key,
    256,
  );
  return safeEqual(bytesToHex(new Uint8Array(bits)), PASSWORD_HASH);
}

export const SESSION_COOKIE = "mylife_session";
export const SESSION_MAX_AGE = MONTH;
