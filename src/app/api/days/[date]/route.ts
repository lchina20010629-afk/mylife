import { NextResponse } from "next/server";
import { hasValidSession } from "@/lib/auth";
import { isDayKey } from "@/lib/dates";
import { apiFailure } from "@/lib/http";
import { getDay } from "@/lib/queries";

export async function GET(_request: Request, context: { params: Promise<{ date: string }> }) {
  const { date } = await context.params;
  if (!isDayKey(date)) {
    return NextResponse.json({ error: "日期格式应为 YYYY-MM-DD" }, { status: 400 });
  }
  try {
    const day = await getDay(date);
    const authed = await hasValidSession();
    const body = authed ? day : { ...day, diary: null };
    return NextResponse.json(body, {
      headers: { "Cache-Control": authed ? "private, no-store" : "no-store" },
    });
  } catch (error) {
    return apiFailure(error);
  }
}
