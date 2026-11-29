"use client";

import { createContext, use, useEffect, useState } from "react";
import { loadDiaryBackup, saveDiaryBackup } from "@/lib/browser-journal";
import { mergeDiaries, type StoredDiary } from "@/lib/journal";

const DiaryContext = createContext<StoredDiary[]>([]);

export function DiaryProvider({ initial, children }: { initial: StoredDiary[]; children: React.ReactNode }) {
  const [diaries, setDiaries] = useState(initial);

  useEffect(() => {
    let cancel = false;
    async function restore() {
      const local = await loadDiaryBackup().catch(() => []);
      let remote = initial;
      try {
        const response = await fetch("/api/private/diaries", { cache: "no-store" });
        if (response.ok) {
          const body: unknown = await response.json();
          if (body && typeof body === "object" && Array.isArray((body as { diaries?: unknown }).diaries)) {
            remote = (body as { diaries: StoredDiary[] }).diaries;
          }
        }
      } catch {
        remote = initial;
      }
      const merged = mergeDiaries(local, remote);
      await saveDiaryBackup(merged).catch(() => undefined);
      if (!cancel) setDiaries(merged);
    }
    void restore();
    return () => {
      cancel = true;
    };
  }, [initial]);

  return <DiaryContext value={diaries}>{children}</DiaryContext>;
}

export function useDiaries() {
  return use(DiaryContext);
}
