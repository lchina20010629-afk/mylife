import {
  STUDY_KINDS,
  THAI_TONES,
  type EnglishLine,
  type StudyKind,
  type StudySection,
  type ThaiItem,
  type ThaiSyllable,
  type ThaiTone,
} from "@/lib/study";

const TONE_MARK: Record<Exclude<ThaiTone, "mid">, string> = {
  low: "\u0300",
  high: "\u0301",
  falling: "\u0302",
  rising: "\u030c",
};

const TONE_MARKS = new Set<string>(Object.values(TONE_MARK));
const VOWEL = /[aeiouɔəɛʉæɨ]/i;
const SPOKEN_BRACKET = /\]/;

const BASE_KEYS = ["kind", "title", "minutes", "body"] as const;
const ENGLISH_KEYS = new Set<string>([...BASE_KEYS, "phrases", "example", "drill", "practice", "aside"]);
const THAI_KEYS = new Set<string>([...BASE_KEYS, "items", "practice", "aside"]);
const PROSE_KEYS = new Set<string>(BASE_KEYS);
const LINE_KEYS = new Set(["text", "ipa", "meaning", "note"]);
const ITEM_KEYS = new Set(["script", "meaning", "syllables", "speaker", "note"]);
const SYLLABLE_KEYS = new Set(["roman", "tone"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function isThaiTone(value: string): value is ThaiTone {
  return (THAI_TONES as readonly string[]).includes(value);
}

function requiredText(value: unknown, label: string, max: number) {
  if (typeof value !== "string") throw new Error(`${label}缺失`);
  const text = value.trim();
  if (!text) throw new Error(`${label}是空的`);
  if (text.length > max) throw new Error(`${label}过长`);
  return text;
}

function rejectUnknown(value: Record<string, unknown>, allowed: Set<string>, label: string) {
  for (const key of Object.keys(value)) {
    if (!allowed.has(key)) throw new Error(`${label}不能包含 ${key}`);
  }
}

export function readStudySection(value: unknown): StudySection {
  if (!isRecord(value)) throw new Error("学习段落格式不对");
  const kind = typeof value.kind === "string" ? value.kind : "";
  if (!STUDY_KINDS.some((item) => item.kind === kind)) throw new Error(`未知学习段落 ${kind || "空"}`);
  const title = requiredText(value.title, "学习段落标题", 200);
  const body = requiredText(value.body, "学习段落正文", 50000);
  if (typeof value.minutes !== "number" || !Number.isInteger(value.minutes) || value.minutes <= 0 || value.minutes > 30) {
    throw new Error("学习段落分钟数不对");
  }
  const studyKind = kind as StudyKind;
  rejectUnknown(value, keysFor(studyKind), `学习段落 ${kind}`);
  const section: StudySection = { kind: studyKind, title, minutes: value.minutes, body };
  if (studyKind === "english") readEnglish(value, section);
  if (studyKind === "thai") readThai(value, section);
  return section;
}

function keysFor(kind: StudyKind) {
  if (kind === "english") return ENGLISH_KEYS;
  if (kind === "thai") return THAI_KEYS;
  return PROSE_KEYS;
}

function readEnglish(value: Record<string, unknown>, section: StudySection) {
  const structured = ["phrases", "example", "drill", "practice", "aside"].some((key) => key in value);
  if (!structured) return;
  if (!Array.isArray(value.phrases) || value.phrases.length < 1 || value.phrases.length > 8) {
    throw new Error("英语课需要 1 到 8 条带音标的短语");
  }
  section.phrases = value.phrases.map((item, index) => readEnglishLine(item, `英语短语 ${index + 1}`));
  if (!("example" in value)) throw new Error("英语课需要带音标的例句");
  section.example = readEnglishLine(value.example, "英语例句");
  if ("drill" in value) section.drill = readEnglishLine(value.drill, "英语练习");
  if ("practice" in value) section.practice = requiredText(value.practice, "英语练习说明", 500);
  if ("aside" in value) section.aside = requiredText(value.aside, "英语说明", 500);
}

function readEnglishLine(value: unknown, label: string): EnglishLine {
  if (!isRecord(value)) throw new Error(`${label}格式不对`);
  rejectUnknown(value, LINE_KEYS, label);
  const text = requiredText(value.text, `${label}原文`, 400);
  if (SPOKEN_BRACKET.test(text)) throw new Error(`${label}原文里不能写 ]`);
  const ipa = requiredText(value.ipa, `${label}音标`, 500);
  if (!/^\/[^\s/][^/]*[^\s/]\/$/.test(ipa) && !/^\/[^\s/]\/$/.test(ipa)) {
    throw new Error(`${label}音标需要写在一对斜线里`);
  }
  if (ipa.includes("\n")) throw new Error(`${label}音标不能换行`);
  const inner = ipa.slice(1, -1);
  if (/\s/.test(inner) && !inner.includes("ˈ")) throw new Error(`${label}音标需要标出重音`);
  const meaning = requiredText(value.meaning, `${label}意思`, 400);
  const line: EnglishLine = { text, ipa, meaning };
  if ("note" in value) line.note = requiredText(value.note, `${label}提示`, 500);
  return line;
}

function readThai(value: Record<string, unknown>, section: StudySection) {
  const structured = ["items", "practice", "aside"].some((key) => key in value);
  if (!structured) return;
  if (!Array.isArray(value.items) || value.items.length < 1 || value.items.length > 16) {
    throw new Error("泰语课需要 1 到 16 个带读音的词");
  }
  section.items = value.items.map((item, index) => readThaiItem(item, index));
  if ("practice" in value) section.practice = requiredText(value.practice, "泰语练习", 500);
  if ("aside" in value) section.aside = requiredText(value.aside, "泰语说明", 500);
}

function readThaiItem(value: unknown, index: number): ThaiItem {
  const label = `泰语第 ${index + 1} 项`;
  if (!isRecord(value)) throw new Error(`${label}格式不对`);
  rejectUnknown(value, ITEM_KEYS, label);
  const script = requiredText(value.script, `${label}泰文`, 80);
  if (SPOKEN_BRACKET.test(script)) throw new Error(`${label}泰文里不能写 ]`);
  if (!/[\u0E00-\u0E7F]/.test(script)) throw new Error(`${label}需要泰文`);
  const meaning = requiredText(value.meaning, `${label}意思`, 400);
  if (!Array.isArray(value.syllables) || value.syllables.length < 1 || value.syllables.length > 8) {
    throw new Error(`${label}需要逐个音节的读音`);
  }
  const syllables = value.syllables.map((syllable, syllableIndex) =>
    readSyllable(syllable, `${label}第 ${syllableIndex + 1} 个音节`),
  );
  const item: ThaiItem = { script, meaning, syllables };
  if ("speaker" in value) {
    if (value.speaker !== "male" && value.speaker !== "female") throw new Error(`${label}的 speaker 只能是 male 或 female`);
    item.speaker = value.speaker;
  }
  if ("note" in value) item.note = requiredText(value.note, `${label}提示`, 500);
  return item;
}

function readSyllable(value: unknown, label: string): ThaiSyllable {
  if (!isRecord(value)) throw new Error(`${label}格式不对`);
  rejectUnknown(value, SYLLABLE_KEYS, label);
  const roman = requiredText(value.roman, `${label}读音`, 32);
  if (!/^[\p{L}\p{M}]+$/u.test(roman)) throw new Error(`${label}只能写一个音节的读音`);
  if (!VOWEL.test(roman.normalize("NFD"))) throw new Error(`${label}缺少元音`);
  if (typeof value.tone !== "string" || !isThaiTone(value.tone)) {
    throw new Error(`${label}的声调必须是 mid、low、falling、high、rising`);
  }
  assertToneMark(roman, value.tone, label);
  return { roman, tone: value.tone };
}

function assertToneMark(roman: string, tone: ThaiTone, label: string) {
  const marks = [...roman.normalize("NFD")].filter((character) => TONE_MARKS.has(character));
  if (tone === "mid") {
    if (marks.length) throw new Error(`${label}是中声，元音上不要加声调符号`);
    return;
  }
  if (marks.length !== 1 || marks[0] !== TONE_MARK[tone]) {
    throw new Error(`${label}的声调符号和 ${tone} 不一致`);
  }
}
