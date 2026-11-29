"use client";

import { createContext, use, useEffect, useState, useSyncExternalStore } from "react";
import { loadDiaryBackup, saveDiaryBackup } from "@/lib/browser-journal";
import { decryptDiaryPayload } from "@/lib/diary-crypto";
import {
  getDiaryPassword,
  getDiaryPasswordServer,
  rememberDiaryPassword,
  subscribeDiaryPassword,
} from "@/lib/diary-session";
import { mergeDiaries, type DiaryStatus, type StoredDiary } from "@/lib/journal";

const lockedMessage = "日记是加密的。再输入一次口令，只留在这个标签页里。";
const openingMessage = "正在打开这篇日记。";
const brokenMessage = "这篇日记打不开。请确认口令，或检查文件是否完整。";

export type OpenedDiary = {
  id: string;
  date: string;
  status: DiaryStatus;
  revision: number;
  createdAt: string;
  title: string;
  body: string;
  error: string | null;
};

const DiaryContext = createContext<OpenedDiary[]>([]);

function sealedMeta(diary: StoredDiary) {
  return {
    id: diary.id,
    date: diary.date,
    status: diary.status,
    revision: diary.revision,
    createdAt: diary.createdAt,
  };
}

function placeholder(diary: StoredDiary, error: string): OpenedDiary {
  return { ...sealedMeta(diary), title: "", body: "", error };
}

export function DiaryProvider({ initial, children }: { initial: StoredDiary[]; children: React.ReactNode }) {
  const [sealed, setSealed] = useState(initial);
  const [opened, setOpened] = useState<{ key: string; diaries: OpenedDiary[] } | null>(null);
  const password = useSyncExternalStore(subscribeDiaryPassword, getDiaryPassword, getDiaryPasswordServer);
  const requestKey = `${password}:${sealed.map((diary) => diary.cipher.ciphertext).join("|")}`;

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
      if (!cancel) setSealed(merged);
    }
    void restore();
    return () => {
      cancel = true;
    };
  }, [initial]);

  useEffect(() => {
    let cancel = false;
    async function openAll() {
      await Promise.resolve();
      if (cancel) return;
      if (!password) {
        setOpened({ key: requestKey, diaries: sealed.map((diary) => placeholder(diary, lockedMessage)) });
        return;
      }
      const next: OpenedDiary[] = [];
      for (const diary of sealed) {
        try {
          const plain = await decryptDiaryPayload(diary.cipher, password);
          next.push({ ...sealedMeta(diary), title: plain.title, body: plain.body, error: null });
        } catch {
          next.push(placeholder(diary, brokenMessage));
        }
      }
      if (!cancel) setOpened({ key: requestKey, diaries: next });
    }
    void openAll();
    return () => {
      cancel = true;
    };
  }, [sealed, password, requestKey]);

  const visible =
    opened && opened.key === requestKey
      ? opened.diaries
      : sealed.map((diary) => placeholder(diary, password ? openingMessage : lockedMessage));

  return <DiaryContext value={visible}>{children}</DiaryContext>;
}

export function useDiaries() {
  return use(DiaryContext);
}

export function DiaryUnlock() {
  const diaries = useDiaries();
  const password = useSyncExternalStore(subscribeDiaryPassword, getDiaryPassword, getDiaryPasswordServer);
  if (diaries.length === 0) return null;
  const failed = Boolean(password) && diaries.some((item) => item.error);
  if (password && !failed) return null;
  return (
    <form
      className="unlock"
      onSubmit={(event) => {
        event.preventDefault();
        const value = String(new FormData(event.currentTarget).get("password") ?? "");
        if (value) rememberDiaryPassword(value);
      }}
    >
      <p>{password ? "口令没能打开这些日记。请再试一次。" : lockedMessage}</p>
      <input name="password" type="password" autoComplete="current-password" aria-label="口令" required />
      <button type="submit" className="text-button">
        打开
      </button>
    </form>
  );
}
