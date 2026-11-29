import type { NewsSection } from "@/lib/news";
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

export type DiaryCipher = {
  version: 1;
  kdf: "pbkdf2-sha256";
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
};

export type StoredDiary = {
  id: string;
  date: string;
  status: DiaryStatus;
  revision: number;
  createdAt: string;
  cipher: DiaryCipher;
};

export type StoredStudy = {
  date: string;
  totalMinutes: number;
  sections: StudySection[];
  updatedAt: string;
};

export type StoredNews = {
  date: string;
  title: string;
  body: string;
  sections: NewsSection[];
  updatedAt: string;
};

export type JournalFile = {
  messages: StoredMessage[];
  diaries: StoredDiary[];
  studies: StoredStudy[];
  news: StoredNews[];
};

export type DayBundle = {
  date: string;
  messages: { externalId: string; sentAt: string; text: string; day: string }[];
  diary: {
    status: DiaryStatus;
    revision: number;
    createdAt: string;
    cipher: DiaryCipher;
  } | null;
  study: {
    totalMinutes: number;
    sections: StudySection[];
    updatedAt: string;
  } | null;
  news: {
    title: string;
    body: string;
    sections: NewsSection[];
    updatedAt: string;
  } | null;
};

export function emptyJournal(): JournalFile {
  return { messages: [], diaries: [], studies: [], news: [] };
}

export function normalizeJournal(value: unknown): JournalFile | null {
  if (!value || typeof value !== "object") return null;
  const journal = value as Partial<JournalFile>;
  if (!Array.isArray(journal.messages) || !Array.isArray(journal.diaries) || !Array.isArray(journal.studies)) return null;
  return {
    messages: journal.messages,
    diaries: journal.diaries,
    studies: journal.studies,
    news: Array.isArray(journal.news) ? journal.news : [],
  };
}

export function isJournalFile(value: unknown): value is JournalFile {
  return normalizeJournal(value) !== null;
}

export function publicJournal(journal: JournalFile): JournalFile {
  return {
    messages: journal.messages,
    diaries: [],
    studies: journal.studies,
    news: journal.news,
  };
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

  const news = new Map<string, StoredNews>();
  for (const item of [...local.news, ...remote.news]) {
    const current = news.get(item.date);
    if (!current || time(item.updatedAt) >= time(current.updatedAt)) news.set(item.date, item);
  }

  return {
    messages: [...messages.values()].sort((a, b) => time(a.sentAt) - time(b.sentAt)),
    diaries: [...diaries.values()].sort((a, b) => b.date.localeCompare(a.date) || b.revision - a.revision),
    studies: [...studies.values()].sort((a, b) => b.date.localeCompare(a.date)),
    news: [...news.values()].sort((a, b) => b.date.localeCompare(a.date)),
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
  const news = journal.news.find((item) => item.date === date) ?? null;
  return {
    date,
    messages,
    diary: diary
      ? {
          status: diary.status === "final" ? "final" : "draft",
          revision: diary.revision,
          createdAt: diary.createdAt,
          cipher: diary.cipher,
        }
      : null,
    study: study
      ? {
          totalMinutes: study.totalMinutes,
          sections: study.sections,
          updatedAt: study.updatedAt,
        }
      : null,
    news: news
      ? {
          title: news.title,
          body: news.body,
          sections: news.sections,
          updatedAt: news.updatedAt,
        }
      : null,
  };
}

export function latestDiaries<T extends { date: string; revision: number }>(journal: { diaries: T[] }) {
  const seen = new Set<string>();
  const latest: T[] = [];
  for (const diary of [...journal.diaries].sort((a, b) => b.date.localeCompare(a.date) || b.revision - a.revision)) {
    if (seen.has(diary.date)) continue;
    seen.add(diary.date);
    latest.push(diary);
  }
  return latest;
}

export function mergeDiaries(local: JournalFile["diaries"], remote: JournalFile["diaries"]) {
  return mergeJournal(
    { ...emptyJournal(), diaries: local },
    { ...emptyJournal(), diaries: remote },
  ).diaries;
}
