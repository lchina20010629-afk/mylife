import "server-only";

import { readJournal } from "@/lib/archive";
import { dayFromJournal, type JournalFile } from "@/lib/journal";

export type { DayBundle, DiaryStatus } from "@/lib/journal";

export async function getDay(date: string) {
  return dayFromJournal(await readJournal(), date);
}

export async function readJournalFile(): Promise<JournalFile> {
  return readJournal();
}
