import { NextResponse } from "next/server";
import { z } from "zod";
import { isDayKey } from "@/lib/dates";
import { NEWS_KINDS, newsLabel, type NewsKind, type NewsSection } from "@/lib/news";
import { STUDY_KINDS, type StudySection } from "@/lib/study";
import { readStudySection } from "@/lib/study-lesson";

export function apiFailure(error: unknown) {
  console.error(error);
  return NextResponse.json({ error: "保存失败" }, { status: 500 });
}

export async function readJson(request: Request) {
  try {
    return { ok: true as const, value: (await request.json()) as unknown };
  } catch {
    return { ok: false as const, response: NextResponse.json({ error: "请求体需要是 JSON" }, { status: 400 }) };
  }
}

function invalid(error: z.ZodError) {
  return NextResponse.json({ error: error.issues[0]?.message ?? "请求格式不正确" }, { status: 400 });
}

const messageSchema = z.object({
  externalId: z.string().trim().min(1, "需要 externalId").max(200, "externalId 过长"),
  sentAt: z.string().trim().min(1, "需要 sentAt"),
  text: z.string().trim().min(1, "消息是空的").max(20000, "单条消息过长"),
});

export function parseMessages(value: unknown) {
  const schema = Array.isArray(value)
    ? z.array(messageSchema).min(1, "至少一条消息").max(100, "一次最多 100 条")
    : messageSchema;
  const parsed = schema.safeParse(value);
  if (!parsed.success) return { ok: false as const, response: invalid(parsed.error) };
  const items = Array.isArray(parsed.data) ? parsed.data : [parsed.data];
  for (const item of items) {
    if (Number.isNaN(Date.parse(item.sentAt))) {
      return {
        ok: false as const,
        response: NextResponse.json({ error: "sentAt 需要是 ISO 时间" }, { status: 400 }),
      };
    }
  }
  return { ok: true as const, items, multiple: Array.isArray(value) };
}

const diarySchema = z.object({
  date: z.string(),
  title: z.string().trim().max(200, "标题过长").optional(),
  body: z.string().trim().min(1, "日记正文是空的").max(100000, "日记过长"),
  status: z.enum(["draft", "final"], "status 只能是 draft 或 final"),
  revision: z.number().int("revision 需要是正整数").positive("revision 需要是正整数"),
});

export function parseDiary(value: unknown) {
  const parsed = diarySchema.safeParse(value);
  if (!parsed.success) return { ok: false as const, response: invalid(parsed.error) };
  if (!isDayKey(parsed.data.date)) {
    return { ok: false as const, response: NextResponse.json({ error: "date 需要是 YYYY-MM-DD" }, { status: 400 }) };
  }
  return {
    ok: true as const,
    diary: {
      date: parsed.data.date,
      title: parsed.data.title ?? "",
      body: parsed.data.body,
      status: parsed.data.status,
      revision: parsed.data.revision,
    },
  };
}

export function parseStudy(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false as const, response: NextResponse.json({ error: "请求格式不正确" }, { status: 400 }) };
  }
  const record = value as { date?: unknown; sections?: unknown };
  if (typeof record.date !== "string" || !isDayKey(record.date)) {
    return { ok: false as const, response: NextResponse.json({ error: "date 需要是 YYYY-MM-DD" }, { status: 400 }) };
  }
  if (!Array.isArray(record.sections) || record.sections.length !== 4) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "需要正好四段：商业、英语、泰语、修身养性" }, { status: 400 }),
    };
  }
  let sections: StudySection[];
  try {
    sections = record.sections.map((section) => readStudySection(section));
  } catch (error) {
    const message = error instanceof Error ? error.message : "学习段落格式不对";
    return { ok: false as const, response: NextResponse.json({ error: message }, { status: 400 }) };
  }
  const seen = new Set(sections.map((section) => section.kind));
  if (seen.size !== 4) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "四段需要各出现一次：商业、英语、泰语、修身养性" }, { status: 400 }),
    };
  }
  const total = sections.reduce((sum, section) => sum + section.minutes, 0);
  if (total > 30) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: `四段合计 ${total} 分钟，需要在 30 分钟以内` }, { status: 400 }),
    };
  }
  const ordered = STUDY_KINDS.map((meta) => sections.find((section) => section.kind === meta.kind)!);
  return { ok: true as const, study: { date: record.date, sections: ordered } };
}

const newsKinds = NEWS_KINDS.map((item) => item.kind) as [NewsKind, ...NewsKind[]];

const newsSectionSchema = z.object({
  kind: z.enum(newsKinds, "kind 只能是 world、web3、malaysia"),
  title: z.string().trim().max(200, "栏目标题过长").optional(),
  body: z.string().trim().min(1, "新闻栏目正文是空的").max(50000, "新闻栏目过长"),
});

export function parseNews(value: unknown) {
  const parsed = z
    .object({
      date: z.string(),
      title: z.string().trim().min(1, "简报需要标题").max(200, "标题过长"),
      body: z.string().max(100000, "简报过长"),
      sections: z.array(newsSectionSchema).optional(),
    })
    .safeParse(value);
  if (!parsed.success) return { ok: false as const, response: invalid(parsed.error) };
  if (!isDayKey(parsed.data.date)) {
    return { ok: false as const, response: NextResponse.json({ error: "date 需要是 YYYY-MM-DD" }, { status: 400 }) };
  }
  const body = parsed.data.body.trim();
  const rawSections = parsed.data.sections;
  if (!body && !rawSections?.length) {
    return { ok: false as const, response: NextResponse.json({ error: "简报正文是空的" }, { status: 400 }) };
  }
  let sections: NewsSection[] = [];
  if (rawSections) {
    if (rawSections.length !== 3) {
      return {
        ok: false as const,
        response: NextResponse.json({ error: "sections 需要正好三段：国际、Web3、马来西亚" }, { status: 400 }),
      };
    }
    const seen = new Set(rawSections.map((section) => section.kind));
    if (seen.size !== 3) {
      return {
        ok: false as const,
        response: NextResponse.json({ error: "三段需要各出现一次：world、web3、malaysia" }, { status: 400 }),
      };
    }
    sections = NEWS_KINDS.map((meta) => {
      const section = rawSections.find((item) => item.kind === meta.kind)!;
      return { kind: meta.kind, title: section.title?.trim() || newsLabel(meta.kind), body: section.body.trim() };
    });
  }
  return {
    ok: true as const,
    news: { date: parsed.data.date, title: parsed.data.title.trim(), body, sections },
  };
}
