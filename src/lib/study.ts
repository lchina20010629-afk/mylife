export const STUDY_KINDS = [
  { kind: "business", label: "商业", level: "中等" },
  { kind: "english", label: "英语", level: "中等" },
  { kind: "thai", label: "泰语", level: "零基础" },
  { kind: "cultivation", label: "修身养性", level: null },
] as const;

export type StudyKind = (typeof STUDY_KINDS)[number]["kind"];

export type StudySection = {
  kind: StudyKind;
  title: string;
  minutes: number;
  body: string;
};

export function studyMeta(kind: StudyKind) {
  return STUDY_KINDS.find((item) => item.kind === kind) ?? STUDY_KINDS[0];
}
