"use client";

import { downloadJournal } from "@/lib/browser-journal";
import { useJournal } from "@/components/journal-provider";

export function ExportJournalButton() {
  const journal = useJournal();
  return (
    <button
      type="button"
      onClick={() => downloadJournal(journal)}
      style={{
        border: 0,
        background: "transparent",
        color: "#6B645C",
        font: "inherit",
        fontSize: 13,
        padding: "8px 0",
        cursor: "pointer",
      }}
    >
      导出
    </button>
  );
}
