"use client";

import { createContext, use, useEffect, useState } from "react";
import { loadPublicJournal, savePublicJournal } from "@/lib/browser-journal";
import { emptyJournal, mergeJournal, normalizeJournal, publicJournal, type JournalFile } from "@/lib/journal";

const JournalContext = createContext<JournalFile>(emptyJournal());

export function JournalProvider({
  initial,
  children,
}: {
  initial: JournalFile;
  children: React.ReactNode;
}) {
  const [journal, setJournal] = useState(() => publicJournal(initial));

  useEffect(() => {
    let cancel = false;
    async function restore() {
      const local = await loadPublicJournal().catch(() => emptyJournal());
      let remote = publicJournal(initial);
      try {
        const response = await fetch("/api/feed", { cache: "no-store" });
        if (response.ok) {
          const body: unknown = await response.json();
          const parsed = normalizeJournal(body);
          if (parsed) remote = publicJournal(parsed);
        }
      } catch {
        remote = publicJournal(initial);
      }
      const merged = publicJournal(mergeJournal(local, remote));
      await savePublicJournal(merged).catch(() => undefined);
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
