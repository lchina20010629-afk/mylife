"use client";

import { downloadJournal } from "@/lib/browser-journal";
import { normalizeJournal } from "@/lib/journal";

export function ExportJournalButton() {
  return (
    <button
      type="button"
      className="text-button"
      onClick={() => {
        void (async () => {
          const response = await fetch("/api/private/export", { cache: "no-store" });
          if (!response.ok) return;
          const parsed = normalizeJournal(await response.json());
          if (!parsed) return;
          downloadJournal(parsed);
        })();
      }}
    >
      导出
    </button>
  );
}
