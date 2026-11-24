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

async function hmac(payload: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) return null;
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

export async function createSessionToken() {
  const expiresAt = Date.now() + MONTH * 1000;
  const payload = String(expiresAt);
  const signature = await hmac(payload);
  if (!signature) return null;
  return `${payload}.${signature}`;
}

export async function verifySessionToken(token: string | undefined | null) {
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expiresAt = Number(payload);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;
  const expected = await hmac(payload);
  if (!expected) return false;
  return safeEqual(signature, expected);
}

export async function passwordMatches(password: string) {
  const expected = process.env.APP_PASSWORD;
  if (!expected) return false;
  return safeEqual(password, expected);
}

export const SESSION_COOKIE = "mylife_session";
export const SESSION_MAX_AGE = MONTH;
