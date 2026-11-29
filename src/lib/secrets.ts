import "server-only";

import { connection } from "next/server";

export type SecretName = "AUTH_SECRET" | "BOT_TOKEN";

const FALLBACK_AUTH_SECRET = "6dd0c43054ebc6b4ce70ddb82d011d988412dd9468eaf1c9efd1c8d55749c697";

export async function readSecret(name: SecretName) {
  await connection();
  const value = process.env[name];
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (trimmed) return trimmed;
  if (name === "AUTH_SECRET") return FALLBACK_AUTH_SECRET;
  return "";
}
