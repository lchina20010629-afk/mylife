import { DiaryProvider } from "@/components/diary-provider";
import { requireUser } from "@/lib/auth";
import { readJournalFile } from "@/lib/queries";

export default async function DiarySectionLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  const journal = await readJournalFile();
  return <DiaryProvider initial={journal.diaries}>{children}</DiaryProvider>;
}
