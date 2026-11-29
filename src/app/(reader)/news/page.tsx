"use client";

import { useJournal } from "@/components/journal-provider";
import { PageBody } from "@/components/page-body";
import { CardLink, PageTitle } from "@/components/ui";
import { EmptyState } from "@/components/empty-state";
import { dayParts } from "@/lib/dates";
import { excerpt } from "@/lib/text";

export default function NewsIndexPage() {
  const rows = [...useJournal().news].sort((a, b) => b.date.localeCompare(a.date));
  const groups = new Map<string, typeof rows>();
  for (const row of rows) {
    const key = dayParts(row.date).monthKey;
    const list = groups.get(key) ?? [];
    list.push(row);
    groups.set(key, list);
  }
  return (
    <PageBody>
      <PageTitle kicker="国际 · Web3 · 马来西亚" title="简报" />
      {rows.length === 0 ? (
        <EmptyState title="还没有简报" body="每天的新闻推送过来之后，会按天留在这里。" />
      ) : (
        <div className="stack" style={{ gap: 28 }}>
          {[...groups.entries()].map(([key, items]) => (
            <section key={key}>
              <h2 className="month-label">{dayParts(items[0].date).monthLabel}</h2>
              <div className="stack">
                {items.map((item) => {
                  const label = dayParts(item.date);
                  const preview = excerpt(item.body || item.sections.map((section) => section.body).join(" "));
                  return (
                    <CardLink key={item.date} href={`/news/${item.date}`}>
                      <div className="card-top">
                        <h3 className="card-title">{item.title}</h3>
                        <p className="card-meta">{label.title}</p>
                      </div>
                      {preview ? <p className="excerpt">{preview}</p> : null}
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
