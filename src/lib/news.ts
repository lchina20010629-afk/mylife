export const NEWS_KINDS = [
  { kind: "world", label: "国际新闻" },
  { kind: "web3", label: "Web3 / 区块链" },
  { kind: "malaysia", label: "马来西亚本地新闻" },
] as const;

export type NewsKind = (typeof NEWS_KINDS)[number]["kind"];

export type NewsSection = {
  kind: NewsKind;
  title: string;
  body: string;
};

export function newsLabel(kind: NewsKind) {
  return NEWS_KINDS.find((item) => item.kind === kind)?.label ?? kind;
}

export function isNewsKind(value: string): value is NewsKind {
  return NEWS_KINDS.some((item) => item.kind === value);
}
