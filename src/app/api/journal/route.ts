import { NextResponse } from "next/server";
import { hasValidSession } from "@/lib/auth";
import { readJournalFile } from "@/lib/queries";

export async function GET() {
  if (!(await hasValidSession())) return NextResponse.json({ error: "未授权" }, { status: 401 });
  return NextResponse.json(await readJournalFile(), { headers: { "Cache-Control": "private, no-store" } });
}
