import { NextResponse } from "next/server";
import { publicJournal } from "@/lib/journal";
import { readJournalFile } from "@/lib/queries";

export async function GET() {
  const journal = publicJournal(await readJournalFile());
  return NextResponse.json(journal, { headers: { "Cache-Control": "no-store" } });
}
