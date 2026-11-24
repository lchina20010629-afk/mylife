import { NextResponse } from "next/server";
import { requireBot } from "@/lib/auth";
import { apiFailure, parseMessages, readJson } from "@/lib/http";
import { saveMessages } from "@/lib/queries";

export async function POST(request: Request) {
  const denied = await requireBot(request);
  if (denied) return denied;
  const body = await readJson(request);
  if (!body.ok) return body.response;
  const parsed = parseMessages(body.value);
  if (!parsed.ok) return parsed.response;
  try {
    const results = await saveMessages(parsed.items);
    if (!parsed.multiple) return NextResponse.json({ ok: true, ...results[0] });
    return NextResponse.json({ ok: true, results });
  } catch (error) {
    return apiFailure(error);
  }
}
