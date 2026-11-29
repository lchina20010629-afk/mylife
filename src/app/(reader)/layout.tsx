import { Suspense } from "react";
import { BottomNav } from "@/components/bottom-nav";
import { JournalProvider } from "@/components/journal-provider";
import { SiteHeader } from "@/components/site-header";
import { SpeechNotice } from "@/components/speak";
import { publicJournal } from "@/lib/journal";
import { readJournalFile } from "@/lib/queries";
import Loading from "./loading";

export const instant = false;

export default function ReaderLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-frame">
      <div className="app-column">
        <Suspense fallback={<Loading />}>
          <PublicArchive>{children}</PublicArchive>
        </Suspense>
      </div>
      <BottomNav />
      <SpeechNotice />
    </div>
  );
}

async function PublicArchive({ children }: { children: React.ReactNode }) {
  const journal = publicJournal(await readJournalFile());
  return (
    <JournalProvider initial={journal}>
      <SiteHeader />
      {children}
    </JournalProvider>
  );
}
