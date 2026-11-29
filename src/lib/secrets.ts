import "server-only";

import { connection } from "next/server";

export type SecretName = "APP_PASSWORD" | "AUTH_SECRET" | "BOT_TOKEN";

export async function readSecret(name: SecretName) {
  await connection();
  const value = process.env[name];
  return typeof value === "string" ? value.trim() : "";
}
