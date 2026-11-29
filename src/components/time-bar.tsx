import { STUDY_KINDS, type StudySection } from "@/lib/study";

export function TimeBar({ sections }: { sections: Pick<StudySection, "kind" | "minutes">[] }) {
  return (
    <div className="timebar">
      <div className="timebar-track" aria-hidden="true">
        {STUDY_KINDS.map((meta, index) => {
          const section = sections.find((item) => item.kind === meta.kind);
          return (
            <span
              key={meta.kind}
              className={section ? "timebar-seg" : "timebar-seg empty"}
              style={{ flexGrow: section?.minutes || 0.35, opacity: section ? 1 - index * 0.18 : 1 }}
            />
          );
        })}
      </div>
      <div className="timebar-legend">
        {STUDY_KINDS.map((meta) => {
          const section = sections.find((item) => item.kind === meta.kind);
          return (
            <span key={meta.kind}>
              {meta.label}
              {section ? <em> {section.minutes}′</em> : null}
            </span>
          );
        })}
      </div>
    </div>
  );
}
