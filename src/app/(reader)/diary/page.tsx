"use client";

import { DiaryUnlock, useDiaries } from "@/components/diary-provider";
import { PageBody } from "@/components/page-body";
import { CardLink, PageTitle } from "@/components/ui";
import { EmptyState } from "@/components/empty-state";
import { StatusPill } from "@/components/status-pill";
import { dayParts } from "@/lib/dates";
import { latestDiaries } from "@/lib/journal";
import { excerpt } from "@/lib/text";

export default function DiaryIndexPage() {
  const rows = latestDiaries({ diaries: useDiaries() });
  const groups = new Map<string, typeof rows>();
  for (const row of rows) {
    const key = dayParts(row.date).monthKey;
    const list = groups.get(key) ?? [];
    list.push(row);
    groups.set(key, list);
  }
  return (
    <PageBody>
      <PageTitle title="日记" />
      <DiaryUnlock />
      {rows.length === 0 ? (
        <EmptyState title="日记还是空白的" body="成篇推送过来之后，会按天留在这里。" />
      ) : (
        <div className="stack" style={{ gap: 28 }}>
          {[...groups.entries()].map(([key, items]) => (
            <section key={key}>
              <h2 className="month-label">{dayParts(items[0].date).monthLabel}</h2>
              <div className="stack">
                {items.map((item) => {
                  const label = dayParts(item.date);
                  const status = item.status === "final" ? "final" : "draft";
                  return (
                    <CardLink key={item.date} href={`/diary/${item.date}`}>
                      <div className="card-top">
                        <h3 className="card-title">
                          {label.title}
                          <span className="card-meta"> {label.weekday}</span>
                        </h3>
                        <StatusPill status={status} />
                      </div>
                      <p className="excerpt">{item.error ?? (item.title || excerpt(item.body) || "这一天")}</p>
                    </CardLink>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </PageBody>
  );
}
