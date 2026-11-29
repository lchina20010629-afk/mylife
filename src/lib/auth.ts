import "server-only";

import { cookies } from "next/headers";
import { connection } from "next/server";
import { passwordMatches, SESSION_COOKIE, verifySessionToken } from "@/lib/crypto";
import { readSecret } from "@/lib/secrets";

export async function hasValidSession() {
  await connection();
  const jar = await cookies();
  return verifySessionToken(jar.get(SESSION_COOKIE)?.value, await readSecret("AUTH_SECRET"));
}

export async function requireUser() {
  if (!(await hasValidSession())) {
    const { redirect } = await import("next/navigation");
    redirect("/login?next=/diary");
  }
}

export async function checkPassword(password: string) {
  if (await passwordMatches(password)) return "ok" as const;
  return "invalid" as const;
}
