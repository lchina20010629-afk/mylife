export const STUDY_KINDS = [
  { kind: "business", label: "商业", level: "中等" },
  { kind: "english", label: "英语", level: "中等" },
  { kind: "thai", label: "泰语", level: "零基础" },
  { kind: "cultivation", label: "修身养性", level: null },
] as const;

export type StudyKind = (typeof STUDY_KINDS)[number]["kind"];

export const THAI_TONES = ["mid", "low", "falling", "high", "rising"] as const;

export type ThaiTone = (typeof THAI_TONES)[number];

export const TONE_LABEL: Record<ThaiTone, { zh: string; en: string }> = {
  mid: { zh: "中", en: "mid" },
  low: { zh: "低", en: "low" },
  falling: { zh: "降", en: "falling" },
  high: { zh: "高", en: "high" },
  rising: { zh: "升", en: "rising" },
};

export type EnglishLine = {
  text: string;
  ipa: string;
  meaning: string;
  note?: string;
};

export type ThaiSyllable = {
  roman: string;
  tone: ThaiTone;
};

export type ThaiItem = {
  script: string;
  meaning: string;
  syllables: ThaiSyllable[];
  speaker?: "male" | "female";
  note?: string;
};

export type StudySection = {
  kind: StudyKind;
  title: string;
  minutes: number;
  body: string;
  phrases?: EnglishLine[];
  example?: EnglishLine;
  drill?: EnglishLine;
  items?: ThaiItem[];
  practice?: string;
  aside?: string;
};

export function studyMeta(kind: StudyKind) {
  return STUDY_KINDS.find((item) => item.kind === kind) ?? STUDY_KINDS[0];
}

export function isStudyKind(value: string): value is StudyKind {
  return STUDY_KINDS.some((item) => item.kind === value);
}

export function firstStudyKind(sections: { kind: string }[]): StudyKind {
  return STUDY_KINDS.find((meta) => sections.some((section) => section.kind === meta.kind))?.kind ?? "business";
}

export function studyHref(date: string, kind: StudyKind) {
  return `/study/${date}/${kind}`;
}
