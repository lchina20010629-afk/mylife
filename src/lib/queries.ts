import "server-only";

import { beijingDayFromInstant } from "@/lib/dates";
import { readJournal, updateJournal } from "@/lib/journal-file";
import {
  dayFromJournal,
  latestDiaries,
  type DiaryStatus,
  type JournalFile,
} from "@/lib/journal";
import type { StudySection } from "@/lib/study";

export type { DayBundle, DiaryStatus } from "@/lib/journal";
export { latestDiaries as listDiaryRows } from "@/lib/journal";

export type IncomingMessage = {
  externalId: string;
  sentAt: string;
  text: string;
};

export function readSections(value: unknown): StudySection[] {
  return Array.isArray(value) ? (value as StudySection[]) : [];
}

export async function saveMessages(items: IncomingMessage[]) {
  return updateJournal((journal) => {
    const results = [];
    for (const item of items) {
      const sentAt = new Date(item.sentAt);
      const day = beijingDayFromInstant(sentAt);
      if (!day) throw new Error("invalid sentAt");
      const existing = journal.messages.find((message) => message.externalId === item.externalId);
      if (existing) {
        results.push({ externalId: item.externalId, day: existing.day, duplicate: true });
        continue;
      }
      journal.messages.push({
        id: crypto.randomUUID(),
        externalId: item.externalId,
        sentAt: sentAt.toISOString(),
        text: item.text,
        day,
        createdAt: new Date().toISOString(),
      });
      results.push({ externalId: item.externalId, day, duplicate: false });
    }
    return { journal, result: results };
  });
}

type DiarySave =
  | { ok: true; duplicate: boolean; revision: number; status: DiaryStatus }
  | { ok: false; status: 409; error: string; currentRevision: number };

export async function saveDiary(input: {
  date: string;
  title: string;
  body: string;
  status: DiaryStatus;
  revision: number;
}) {
  return updateJournal<DiarySave>((journal) => {
    const rows = journal.diaries
      .filter((diary) => diary.date === input.date)
      .sort((a, b) => b.revision - a.revision);
    const same = rows.find((diary) => diary.revision === input.revision);
    if (same) {
      const unchanged = same.body === input.body && same.status === input.status && same.title === input.title;
      if (unchanged) {
        return {
          journal,
          result: { ok: true as const, duplicate: true, revision: same.revision, status: same.status },
        };
      }
      return {
        journal,
        result: {
          ok: false as const,
          status: 409,
          error: "同一修订号的内容不一致",
          currentRevision: rows[0]?.revision ?? input.revision,
        },
      };
    }
    const latest = rows[0]?.revision ?? 0;
    if (input.revision <= latest) {
      return {
        journal,
        result: {
          ok: false as const,
          status: 409,
          error: "修订号必须大于当前版本",
          currentRevision: latest,
        },
      };
    }
    journal.diaries.push({
      id: crypto.randomUUID(),
      date: input.date,
      title: input.title,
      body: input.body,
      status: input.status,
      revision: input.revision,
      createdAt: new Date().toISOString(),
    });
    return {
      journal,
      result: { ok: true as const, duplicate: false, revision: input.revision, status: input.status },
    };
  });
}

export async function saveStudy(input: { date: string; sections: StudySection[] }) {
  const totalMinutes = input.sections.reduce((sum, section) => sum + section.minutes, 0);
  await updateJournal((journal) => {
    const next = {
      date: input.date,
      totalMinutes,
      sections: input.sections,
      updatedAt: new Date().toISOString(),
    };
    const index = journal.studies.findIndex((study) => study.date === input.date);
    if (index >= 0) journal.studies[index] = next;
    else journal.studies.push(next);
    return { journal, result: undefined };
  });
  return { totalMinutes };
}

export async function getDay(date: string) {
  return dayFromJournal(await readJournal(), date);
}

export async function listDiaries() {
  return latestDiaries(await readJournal());
}

export async function listStudies() {
  const journal = await readJournal();
  return [...journal.studies].sort((a, b) => b.date.localeCompare(a.date));
}

export async function readJournalFile(): Promise<JournalFile> {
  return readJournal();
}
