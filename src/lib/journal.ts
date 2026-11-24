import type { StudySection } from "@/lib/study";

export type DiaryStatus = "draft" | "final";

export type StoredMessage = {
  id: string;
  externalId: string;
  sentAt: string;
  text: string;
  day: string;
  createdAt: string;
};

export type StoredDiary = {
  id: string;
  date: string;
  title: string;
  body: string;
  status: DiaryStatus;
  revision: number;
  createdAt: string;
};

export type StoredStudy = {
  date: string;
  totalMinutes: number;
  sections: StudySection[];
  updatedAt: string;
};

export type JournalFile = {
  messages: StoredMessage[];
  diaries: StoredDiary[];
  studies: StoredStudy[];
};

export type DayBundle = {
  date: string;
  messages: { externalId: string; sentAt: string; text: string; day: string }[];
  diary: {
    title: string;
    body: string;
    status: DiaryStatus;
    revision: number;
    createdAt: string;
  } | null;
  study: {
    totalMinutes: number;
    sections: StudySection[];
    updatedAt: string;
  } | null;
};

export function emptyJournal(): JournalFile {
  return { messages: [], diaries: [], studies: [] };
}

export function isJournalFile(value: unknown): value is JournalFile {
  if (!value || typeof value !== "object") return false;
  const journal = value as JournalFile;
  return Array.isArray(journal.messages) && Array.isArray(journal.diaries) && Array.isArray(journal.studies);
}

function time(value: string) {
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function mergeJournal(local: JournalFile, remote: JournalFile): JournalFile {
  const messages = new Map<string, StoredMessage>();
  for (const message of [...local.messages, ...remote.messages]) {
    messages.set(message.externalId, message);
  }

  const diaries = new Map<string, StoredDiary>();
  for (const diary of [...local.diaries, ...remote.diaries]) {
    diaries.set(`${diary.date}:${diary.revision}`, diary);
  }

  const studies = new Map<string, StoredStudy>();
  for (const study of [...local.studies, ...remote.studies]) {
    const current = studies.get(study.date);
    if (!current || time(study.updatedAt) >= time(current.updatedAt)) studies.set(study.date, study);
  }

  return {
    messages: [...messages.values()].sort((a, b) => time(a.sentAt) - time(b.sentAt)),
    diaries: [...diaries.values()].sort((a, b) => b.date.localeCompare(a.date) || b.revision - a.revision),
    studies: [...studies.values()].sort((a, b) => b.date.localeCompare(a.date)),
  };
}

export function dayFromJournal(journal: JournalFile, date: string): DayBundle {
  const messages = journal.messages
    .filter((message) => message.day === date)
    .sort((a, b) => time(a.sentAt) - time(b.sentAt))
    .map((message) => ({
      externalId: message.externalId,
      sentAt: message.sentAt,
      text: message.text,
      day: message.day,
    }));
  const diary = journal.diaries
    .filter((item) => item.date === date)
    .sort((a, b) => b.revision - a.revision)[0];
  const study = journal.studies.find((item) => item.date === date) ?? null;
  return {
    date,
    messages,
    diary: diary
      ? {
          title: diary.title,
          body: diary.body,
          status: diary.status === "final" ? "final" : "draft",
          revision: diary.revision,
          createdAt: diary.createdAt,
        }
      : null,
    study: study
      ? {
          totalMinutes: study.totalMinutes,
          sections: study.sections,
          updatedAt: study.updatedAt,
        }
      : null,
  };
}

export function latestDiaries(journal: JournalFile) {
  const seen = new Set<string>();
  const latest = [];
  for (const diary of [...journal.diaries].sort((a, b) => b.date.localeCompare(a.date) || b.revision - a.revision)) {
    if (seen.has(diary.date)) continue;
    seen.add(diary.date);
    latest.push(diary);
  }
  return latest;
}
