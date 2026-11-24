"use client";

import { createContext, use, useEffect, useState } from "react";
import { loadLocalJournal, saveLocalJournal } from "@/lib/browser-journal";
import { emptyJournal, isJournalFile, mergeJournal, type JournalFile } from "@/lib/journal";

const JournalContext = createContext<JournalFile>(emptyJournal());

export function JournalProvider({
  initial,
  children,
}: {
  initial: JournalFile;
  children: React.ReactNode;
}) {
  const [journal, setJournal] = useState(initial);

  useEffect(() => {
    let cancel = false;
    async function restore() {
      const local = (await loadLocalJournal().catch(() => null)) ?? emptyJournal();
      let remote = initial;
      try {
        const response = await fetch("/api/journal");
        if (response.ok) {
          const body: unknown = await response.json();
          if (isJournalFile(body)) remote = body;
        }
      } catch {
        remote = initial;
      }
      const merged = mergeJournal(local, remote);
      await saveLocalJournal(merged).catch(() => undefined);
      if (!cancel) setJournal(merged);
    }
    void restore();
    return () => {
      cancel = true;
    };
  }, [initial]);

  return <JournalContext value={journal}>{children}</JournalContext>;
}

export function useJournal() {
  return use(JournalContext);
}
