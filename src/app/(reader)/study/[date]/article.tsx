"use client";

import { useRef } from "react";
import { useJournal } from "@/components/journal-provider";
import { MarkdownBody } from "@/components/markdown-body";
import { PageBody } from "@/components/page-body";
import { PlaySectionButton } from "@/components/speak";
import { BackLink, Card, PageTitle } from "@/components/ui";
import { dayParts } from "@/lib/dates";
import { dayFromJournal } from "@/lib/journal";
import { STUDY_KINDS, type StudySection } from "@/lib/study";

export function StudyArticle({ date }: { date: string }) {
  const day = dayFromJournal(useJournal(), date);
  const label = dayParts(date);
  return (
    <PageBody>
      <BackLink href="/study">返回学习</BackLink>
      <PageTitle
        kicker={day.study ? `${label.full} · ${day.study.totalMinutes} 分钟` : label.full}
        title={label.title}
      />
      <div className="stack">
        {STUDY_KINDS.map((meta) => (
          <StudySectionCard key={meta.kind} meta={meta} section={day.study?.sections.find((item) => item.kind === meta.kind)} />
        ))}
      </div>
    </PageBody>
  );
}

function StudySectionCard({
  meta,
  section,
}: {
  meta: (typeof STUDY_KINDS)[number];
  section: StudySection | undefined;
}) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const variant = meta.kind === "thai" ? "thai" : meta.kind === "english" ? "english" : "body";
  return (
    <Card>
      <div ref={scopeRef}>
        <div className="lesson-kicker">
          <h2>
            {meta.label}
            {meta.level ? <span> {meta.level}</span> : null}
          </h2>
          {section ? <p className="lesson-minutes">{section.minutes} 分钟</p> : null}
        </div>
        {section ? (
          <div className="lesson">
            <h3>{section.title}</h3>
            {meta.kind === "english" || meta.kind === "thai" ? (
              <PlaySectionButton kind={meta.kind} body={section.body} scopeRef={scopeRef} />
            ) : null}
            <MarkdownBody variant={variant}>{section.body}</MarkdownBody>
          </div>
        ) : (
          <p className="excerpt">这一段还没送来</p>
        )}
      </div>
    </Card>
  );
}
