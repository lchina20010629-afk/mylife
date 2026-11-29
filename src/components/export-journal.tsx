"use client";

import { downloadJournal } from "@/lib/browser-journal";
import { decryptDiaryPayload } from "@/lib/diary-crypto";
import { getDiaryPassword } from "@/lib/diary-session";
import { normalizeJournal, type StoredDiary } from "@/lib/journal";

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
          const password = getDiaryPassword();
          if (!password) {
            downloadJournal(parsed);
            return;
          }
          const diaries = [];
          for (const diary of parsed.diaries) {
            if (!password) continue;
            try {
              const plain = await decryptDiaryPayload((diary as StoredDiary).cipher, password);
              diaries.push({
                date: diary.date,
                status: diary.status,
                revision: diary.revision,
                createdAt: diary.createdAt,
                title: plain.title,
                body: plain.body,
              });
            } catch {
              // 解不开的一篇不写进导出文件。
            }
          }
          downloadJournal({ ...parsed, diaries });
        })();
      }}
    >
      导出
    </button>
  );
}
