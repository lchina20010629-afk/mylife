import { isNewsKind, newsLabel, type NewsKind, type NewsSection } from "@/lib/news";
import type { StoredDiary, StoredMessage, StoredNews, StoredStudy } from "@/lib/journal";
import { STUDY_KINDS, type StudyKind, type StudySection } from "@/lib/study";

const DAY = /^\d{4}-\d{2}-\d{2}$/;

export function studyPath(date: string) {
  return `content/study/${date}.json`;
}

export function diaryPath(date: string) {
  return `content/diary/${date}.md`;
}

export function newsPath(date: string) {
  return `content/news/${date}.md`;
}

export function messagesPath(date: string) {
  return `content/messages/${date}.json`;
}

export function dateFromContentPath(filePath: string) {
  const match = filePath.match(/(\d{4}-\d{2}-\d{2})\.(?:json|md)$/);
  return match && DAY.test(match[1]) ? match[1] : null;
}

function newline(value: string) {
  return value.endsWith("\n") ? value : `${value}\n`;
}

function quoted(value: string) {
  return JSON.stringify(value);
}

function splitFrontmatter(source: string) {
  const text = source.replace(/^\uFEFF/, "");
  if (!text.startsWith("---\n") && !text.startsWith("---\r\n")) return { meta: {} as Record<string, string>, body: text };
  const end = text.indexOf("\n---", 3);
  if (end < 0) return { meta: {} as Record<string, string>, body: text };
  const raw = text.slice(text.startsWith("---\r\n") ? 5 : 4, end);
  const body = text.slice(end + 4).replace(/^(?:\r?\n)+/, "");
  const meta: Record<string, string> = {};
  for (const line of raw.split(/\r?\n/)) {
    const match = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!match) continue;
    meta[match[1]] = decodeScalar(match[2].trim());
  }
  return { meta, body };
}

function decodeScalar(value: string) {
  if (value.startsWith('"') && value.endsWith('"')) {
    try {
      const parsed: unknown = JSON.parse(value);
      if (typeof parsed === "string") return parsed;
    } catch {
      return value.slice(1, -1);
    }
  }
  return value;
}

export function serializeStudy(study: StoredStudy) {
  return newline(
    JSON.stringify(
      {
        date: study.date,
        totalMinutes: study.totalMinutes,
        updatedAt: study.updatedAt,
        sections: study.sections,
      },
      null,
      2,
    ),
  );
}

export function parseStudyFile(text: string, date: string): StoredStudy {
  const value: unknown = JSON.parse(text);
  if (!value || typeof value !== "object") throw new Error("学习档案不是 JSON 对象");
  const record = value as Partial<StoredStudy>;
  if (!Array.isArray(record.sections)) throw new Error("学习档案缺少 sections");
  if (typeof record.date === "string" && record.date !== date) throw new Error("学习档案日期和文件名不一致");
  const sections = record.sections.map((section) => parseStudySection(section));
  const seen = new Set(sections.map((section) => section.kind));
  if (seen.size !== STUDY_KINDS.length || sections.length !== STUDY_KINDS.length) {
    throw new Error("学习档案需要四段各一次");
  }
  const ordered = STUDY_KINDS.map((meta) => sections.find((section) => section.kind === meta.kind)!);
  const total = ordered.reduce((sum, section) => sum + section.minutes, 0);
  if (total > 30) throw new Error(`学习档案合计 ${total} 分钟，需要在 30 分钟以内`);
  return {
    date,
    totalMinutes: total,
    sections: ordered,
    updatedAt: typeof record.updatedAt === "string" ? record.updatedAt : new Date(0).toISOString(),
  };
}

function parseStudySection(value: unknown): StudySection {
  if (!value || typeof value !== "object") throw new Error("学习段落格式不对");
  const section = value as Partial<StudySection>;
  const kind = typeof section.kind === "string" ? section.kind : "";
  if (!STUDY_KINDS.some((item) => item.kind === kind)) throw new Error(`未知学习段落 ${kind}`);
  if (typeof section.title !== "string" || !section.title.trim()) throw new Error("学习段落缺少标题");
  if (typeof section.body !== "string" || !section.body.trim()) throw new Error("学习段落缺少正文");
  if (typeof section.minutes !== "number" || !Number.isInteger(section.minutes) || section.minutes <= 0) {
    throw new Error("学习段落分钟数不对");
  }
  return {
    kind: kind as StudyKind,
    title: section.title.trim(),
    minutes: section.minutes,
    body: section.body.trim(),
  };
}

export function serializeDiary(diary: Pick<StoredDiary, "title" | "status" | "revision" | "body" | "createdAt">) {
  return newline(
    [
      "---",
      `title: ${quoted(diary.title)}`,
      `status: ${diary.status}`,
      `revision: ${diary.revision}`,
      `updatedAt: ${quoted(diary.createdAt)}`,
      "---",
      "",
      diary.body,
    ].join("\n"),
  );
}

export function parseDiaryFile(text: string, date: string): StoredDiary {
  const { meta, body } = splitFrontmatter(text);
  const status = meta.status === "final" ? "final" : meta.status === "draft" ? "draft" : null;
  const revision = Number(meta.revision);
  if (!status || !Number.isInteger(revision) || revision <= 0) throw new Error("日记档案缺少 status 或 revision");
  const updatedAt = meta.updatedAt || new Date(0).toISOString();
  return {
    id: `${date}:${revision}`,
    date,
    title: meta.title ?? "",
    body: body.replace(/\s+$/, ""),
    status,
    revision,
    createdAt: updatedAt,
  };
}

export function serializeNews(news: StoredNews) {
  const lines = ["---", `title: ${quoted(news.title)}`, `updatedAt: ${quoted(news.updatedAt)}`, "---", ""];
  if (news.body.trim()) lines.push(news.body.trim(), "");
  for (const section of news.sections) {
    lines.push(`<!-- section:${section.kind} -->`, "", `## ${section.title}`, "", section.body.trim(), "");
  }
  return newline(lines.join("\n"));
}

export function parseNewsFile(text: string, date: string): StoredNews {
  const { meta, body } = splitFrontmatter(text);
  const title = meta.title?.trim() ?? "";
  if (!title) throw new Error("简报档案缺少标题");
  const marker = /<!--\s*section:(world|web3|malaysia)\s*-->/g;
  const matches = [...body.matchAll(marker)];
  if (!matches.length) {
    const whole = body.trim();
    if (!whole) throw new Error("简报档案正文是空的");
    return {
      date,
      title,
      body: whole,
      sections: [],
      updatedAt: meta.updatedAt || new Date(0).toISOString(),
    };
  }
  const lead = body.slice(0, matches[0].index).trim();
  const sections: NewsSection[] = matches.map((match, index) => {
    const kind = match[1] as NewsKind;
    const start = (match.index ?? 0) + match[0].length;
    const end = index + 1 < matches.length ? (matches[index + 1].index ?? body.length) : body.length;
    const chunk = body.slice(start, end).trim();
    const heading = chunk.match(/^##\s+(.+)\n?/);
    const sectionBody = (heading ? chunk.slice(heading[0].length) : chunk).trim();
    return {
      kind,
      title: heading?.[1]?.trim() || newsLabel(kind),
      body: sectionBody,
    };
  });
  const seen = new Set(sections.map((section) => section.kind));
  const required: NewsKind[] = ["world", "web3", "malaysia"];
  const complete = seen.size === 3 && required.every((kind) => seen.has(kind));
  if (!complete || sections.some((section) => !isNewsKind(section.kind) || !section.body)) {
    throw new Error("简报栏目需要 world、web3、malaysia 各一段，且正文不能空");
  }
  return {
    date,
    title,
    body: lead,
    sections,
    updatedAt: meta.updatedAt || new Date(0).toISOString(),
  };
}

export function serializeMessages(date: string, messages: StoredMessage[]) {
  return newline(
    JSON.stringify(
      {
        date,
        messages: messages.map((message) => ({
          id: message.id,
          externalId: message.externalId,
          sentAt: message.sentAt,
          text: message.text,
          createdAt: message.createdAt,
        })),
      },
      null,
      2,
    ),
  );
}

export function parseMessagesFile(text: string, date: string): StoredMessage[] {
  const value: unknown = JSON.parse(text);
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const record = value as { date?: unknown };
    if (typeof record.date === "string" && record.date !== date) throw new Error("消息档案日期和文件名不一致");
  }
  const list = Array.isArray(value)
    ? value
    : value && typeof value === "object" && Array.isArray((value as { messages?: unknown }).messages)
      ? (value as { messages: unknown[] }).messages
      : null;
  if (!list) throw new Error("消息档案不是列表");
  return list.map((item) => {
    if (!item || typeof item !== "object") throw new Error("消息格式不对");
    const message = item as Partial<StoredMessage>;
    if (typeof message.externalId !== "string" || !message.externalId.trim()) throw new Error("消息缺少 externalId");
    if (typeof message.text !== "string") throw new Error("消息缺少正文");
    if (typeof message.sentAt !== "string" || Number.isNaN(Date.parse(message.sentAt))) throw new Error("消息时间不对");
    return {
      id: typeof message.id === "string" && message.id ? message.id : message.externalId,
      externalId: message.externalId,
      sentAt: new Date(message.sentAt).toISOString(),
      text: message.text,
      day: date,
      createdAt: typeof message.createdAt === "string" ? message.createdAt : new Date(message.sentAt).toISOString(),
    };
  });
}
