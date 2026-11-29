import { NextResponse } from "next/server";
import { apiFailure, parseNews, readJson } from "@/lib/http";
import { saveNews } from "@/lib/queries";

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body.ok) return body.response;
  const parsed = parseNews(body.value);
  if (!parsed.ok) return parsed.response;
  try {
    const saved = await saveNews(parsed.news);
    return NextResponse.json({ ok: true, date: saved.date });
  } catch (error) {
    return apiFailure(error);
  }
}
