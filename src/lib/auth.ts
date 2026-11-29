import "server-only";

import { cookies } from "next/headers";
import { connection } from "next/server";
import { NextResponse } from "next/server";
import { passwordMatches, safeEqual, SESSION_COOKIE, verifySessionToken } from "@/lib/crypto";
import { readSecret } from "@/lib/secrets";

export async function hasValidSession() {
  await connection();
  const jar = await cookies();
  return verifySessionToken(jar.get(SESSION_COOKIE)?.value, await readSecret("AUTH_SECRET"));
}

export async function requireUser() {
  if (!(await hasValidSession())) {
    const { redirect } = await import("next/navigation");
    redirect("/login");
  }
}

export async function checkPassword(password: string) {
  const expected = await readSecret("APP_PASSWORD");
  if (!expected) return "missing" as const;
  if (await passwordMatches(password, expected)) return "ok" as const;
  return "invalid" as const;
}

export async function requireBot(request: Request) {
  const expected = await readSecret("BOT_TOKEN");
  const header = request.headers.get("authorization") ?? "";
  const provided = header.startsWith("Bearer ") ? header.slice("Bearer ".length) : "";
  if (!expected || !(await safeEqual(provided, expected))) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }
  return null;
}
