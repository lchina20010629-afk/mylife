import { NextResponse } from "next/server";
import { z } from "zod";
import { isDayKey } from "@/lib/dates";
import { STUDY_KINDS, type StudyKind, type StudySection } from "@/lib/study";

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

const kinds = STUDY_KINDS.map((item) => item.kind) as [StudyKind, ...StudyKind[]];

const sectionSchema = z.object({
  kind: z.enum(kinds, "kind 只能是 business、english、thai、cultivation"),
  title: z.string().trim().min(1, "学习段落需要标题").max(200, "标题过长"),
  minutes: z.number().int("minutes 需要是正整数").positive("minutes 需要是正整数").max(30, "单段不能超过 30 分钟"),
  body: z.string().trim().min(1, "学习段落正文是空的").max(50000, "学习段落过长"),
});

export function parseStudy(value: unknown) {
  const parsed = z
    .object({
      date: z.string(),
      sections: z.array(sectionSchema).length(4, "需要正好四段：商业、英语、泰语、修身养性"),
    })
    .safeParse(value);
  if (!parsed.success) return { ok: false as const, response: invalid(parsed.error) };
  if (!isDayKey(parsed.data.date)) {
    return { ok: false as const, response: NextResponse.json({ error: "date 需要是 YYYY-MM-DD" }, { status: 400 }) };
  }
  const sections = parsed.data.sections as StudySection[];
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
  return { ok: true as const, study: { date: parsed.data.date, sections: ordered } };
}
