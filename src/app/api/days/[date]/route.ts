import { NextResponse } from "next/server";
import { isDayKey } from "@/lib/dates";
import { apiFailure } from "@/lib/http";
import { getDay } from "@/lib/queries";

export async function GET(_request: Request, context: { params: Promise<{ date: string }> }) {
  const { date } = await context.params;
  if (!isDayKey(date)) {
    return NextResponse.json({ error: "日期格式应为 YYYY-MM-DD" }, { status: 400 });
  }
  try {
    return NextResponse.json(await getDay(date));
  } catch (error) {
    return apiFailure(error);
  }
}
