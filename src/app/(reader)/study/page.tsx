"use client";

import { useJournal } from "@/components/journal-provider";
import { PageBody } from "@/components/page-body";
import { CardLink, PageTitle } from "@/components/ui";
import { EmptyState } from "@/components/empty-state";
import { TimeBar } from "@/components/time-bar";
import { dayParts } from "@/lib/dates";
import { firstStudyKind, studyHref } from "@/lib/study";

export default function StudyIndexPage() {
  const rows = [...useJournal().studies].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <PageBody>
      <PageTitle title="学习" />
      {rows.length === 0 ? (
        <EmptyState title="还没有功课" body="每天的四段学习推送过来之后，会留在这里。" />
      ) : (
        <div className="stack">
          {rows.map((row) => {
            const label = dayParts(row.date);
            return (
              <CardLink key={row.date} href={studyHref(row.date, firstStudyKind(row.sections))}>
                <div className="card-top">
                  <h3 className="card-title">
                    {label.title}
                    <span className="card-meta"> {label.weekday}</span>
                  </h3>
                  <p className="card-meta">{row.totalMinutes} 分钟</p>
                </div>
                <div style={{ marginTop: 14 }}>
                  <TimeBar sections={row.sections} />
                </div>
              </CardLink>
            );
          })}
        </div>
      )}
    </PageBody>
  );
}
