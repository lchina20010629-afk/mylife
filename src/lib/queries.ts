import "server-only";

import {
  diaryPath,
  messagesPath,
  newsPath,
  persistFiles,
  readJournal,
  studyPath,
  withArchiveRetry,
} from "@/lib/archive";
import { serializeDiary, serializeMessages, serializeNews, serializeStudy } from "@/lib/archive-format";
import { beijingDayFromInstant } from "@/lib/dates";
import { dayFromJournal, latestDiaries, type DiaryStatus, type JournalFile, type StoredNews } from "@/lib/journal";
import type { NewsSection } from "@/lib/news";
import type { StudySection } from "@/lib/study";

export type { DayBundle, DiaryStatus } from "@/lib/journal";
export { latestDiaries as listDiaryRows } from "@/lib/journal";

export type IncomingMessage = {
  externalId: string;
  sentAt: string;
  text: string;
};

export async function saveMessages(items: IncomingMessage[]) {
  return withArchiveRetry(async () => {
    const journal = await readJournal();
    const results: { externalId: string; day: string; duplicate: boolean }[] = [];
    const touched = new Map<string, JournalFile["messages"]>();
    for (const item of items) {
      const sentAt = new Date(item.sentAt);
      const day = beijingDayFromInstant(sentAt);
      if (!day) throw new Error("invalid sentAt");
      const existing = journal.messages.find((message) => message.externalId === item.externalId);
      if (existing) {
        results.push({ externalId: item.externalId, day: existing.day, duplicate: true });
        continue;
      }
      const created = {
        id: crypto.randomUUID(),
        externalId: item.externalId,
        sentAt: sentAt.toISOString(),
        text: item.text,
        day,
        createdAt: new Date().toISOString(),
      };
      journal.messages.push(created);
      const dayMessages = journal.messages.filter((message) => message.day === day);
      touched.set(day, dayMessages);
      results.push({ externalId: item.externalId, day, duplicate: false });
    }
    if (touched.size) {
      await persistFiles(
        [...touched.entries()].map(([day, messages]) => ({
          path: messagesPath(day),
          content: serializeMessages(day, messages),
        })),
        `消息 ${[...touched.keys()].sort().join("、")}`,
      );
    }
    return results;
  });
}

export async function saveDiary(input: {
  date: string;
  title: string;
  body: string;
  status: DiaryStatus;
  revision: number;
}) {
  return withArchiveRetry(async () => {
    const journal = await readJournal();
    const current = journal.diaries
      .filter((diary) => diary.date === input.date)
      .sort((a, b) => b.revision - a.revision)[0];
    if (current && current.revision === input.revision) {
      const unchanged = current.body === input.body && current.status === input.status && current.title === input.title;
      if (unchanged) {
        return { ok: true as const, duplicate: true, revision: current.revision, status: current.status };
      }
      return {
        ok: false as const,
        status: 409 as const,
        error: "同一修订号的内容不一致",
        currentRevision: current.revision,
      };
    }
    const latest = current?.revision ?? 0;
    if (input.revision <= latest) {
      return {
        ok: false as const,
        status: 409 as const,
        error: "修订号必须大于当前版本",
        currentRevision: latest,
      };
    }
    const createdAt = new Date().toISOString();
    await persistFiles(
      [
        {
          path: diaryPath(input.date),
          content: serializeDiary({
            title: input.title,
            status: input.status,
            revision: input.revision,
            body: input.body,
            createdAt,
          }),
        },
      ],
      `日记 ${input.date}`,
    );
    return { ok: true as const, duplicate: false, revision: input.revision, status: input.status };
  });
}

export async function saveStudy(input: { date: string; sections: StudySection[] }) {
  const totalMinutes = input.sections.reduce((sum, section) => sum + section.minutes, 0);
  const updatedAt = new Date().toISOString();
  await withArchiveRetry(() =>
    persistFiles(
      [
        {
          path: studyPath(input.date),
          content: serializeStudy({
            date: input.date,
            totalMinutes,
            sections: input.sections,
            updatedAt,
          }),
        },
      ],
      `学习 ${input.date}`,
    ),
  );
  return { totalMinutes };
}

export async function saveNews(input: { date: string; title: string; body: string; sections: NewsSection[] }) {
  const news: StoredNews = {
    date: input.date,
    title: input.title,
    body: input.body,
    sections: input.sections,
    updatedAt: new Date().toISOString(),
  };
  await withArchiveRetry(() =>
    persistFiles([{ path: newsPath(input.date), content: serializeNews(news) }], `简报 ${input.date}`),
  );
  return { date: input.date };
}

export async function getDay(date: string) {
  return dayFromJournal(await readJournal(), date);
}

export async function listDiaries() {
  return latestDiaries(await readJournal());
}

export async function readJournalFile(): Promise<JournalFile> {
  return readJournal();
}
