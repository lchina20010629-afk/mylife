import { NextResponse } from "next/server";
import { apiFailure, parseStudy, readJson } from "@/lib/http";
import { saveStudy } from "@/lib/queries";

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body.ok) return body.response;
  const parsed = parseStudy(body.value);
  if (!parsed.ok) return parsed.response;
  try {
    const saved = await saveStudy(parsed.study);
    return NextResponse.json({ ok: true, date: parsed.study.date, totalMinutes: saved.totalMinutes });
  } catch (error) {
    return apiFailure(error);
  }
}
