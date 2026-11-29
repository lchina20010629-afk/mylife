export function StatusPill({ status }: { status: "draft" | "final" }) {
  const draft = status === "draft";
  return <span className={draft ? "pill pill-draft" : "pill"}>{draft ? "待确认" : "已入册"}</span>;
}
