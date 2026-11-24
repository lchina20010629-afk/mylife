import { NextResponse } from "next/server";
import { requireBot } from "@/lib/auth";
import { apiFailure, parseDiary, readJson } from "@/lib/http";
import { saveDiary } from "@/lib/queries";

export async function POST(request: Request) {
  const denied = await requireBot(request);
  if (denied) return denied;
  const body = await readJson(request);
  if (!body.ok) return body.response;
  const parsed = parseDiary(body.value);
  if (!parsed.ok) return parsed.response;
  try {
    const saved = await saveDiary(parsed.diary);
    if (!saved.ok) {
      return NextResponse.json(
        { error: saved.error, currentRevision: saved.currentRevision },
        { status: saved.status },
      );
    }
    return NextResponse.json({
      ok: true,
      date: parsed.diary.date,
      revision: saved.revision,
      status: saved.status,
      duplicate: saved.duplicate,
    });
  } catch (error) {
    return apiFailure(error);
  }
}
