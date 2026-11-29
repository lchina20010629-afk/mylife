"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/crypto";
import { checkPassword } from "@/lib/auth";
import { readSecret } from "@/lib/secrets";

export type LoginState = { error: string | null };

export async function login(_state: LoginState, formData: FormData): Promise<LoginState> {
  const password = String(formData.get("password") ?? "");
  const result = await checkPassword(password);
  if (result === "missing") return { error: "还没有设置 APP_PASSWORD" };
  if (result !== "ok") return { error: "口令不对" };
  const token = await createSessionToken(await readSecret("AUTH_SECRET"));
  if (!token) return { error: "还没有设置 AUTH_SECRET" };
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  redirect("/");
}
