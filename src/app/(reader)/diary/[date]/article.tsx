"use client";

import { DiaryUnlock, useDiaries } from "@/components/diary-provider";
import { MarkdownBody } from "@/components/markdown-body";
import { PageBody } from "@/components/page-body";
import { BackLink, PageTitle } from "@/components/ui";
import { EmptyState } from "@/components/empty-state";
import { StatusPill } from "@/components/status-pill";
import { dayParts } from "@/lib/dates";
import { latestDiaries } from "@/lib/journal";

export function DiaryArticle({ date }: { date: string }) {
  const diary = latestDiaries({ diaries: useDiaries() }).find((item) => item.date === date) ?? null;
  const label = dayParts(date);
  return (
    <PageBody>
      <BackLink href="/diary">返回日记</BackLink>
      <PageTitle kicker={`${label.full} · ${label.weekday}`} title={label.title} />
      <DiaryUnlock />
      {diary ? (
        <>
          <div className="status-row">
            <StatusPill status={diary.status === "final" ? "final" : "draft"} />
          </div>
          {diary.error ? (
            <p className="lede">{diary.error}</p>
          ) : (
            <>
              {diary.title ? <h2 className="diary-title">{diary.title}</h2> : null}
              {diary.body ? <MarkdownBody>{diary.body}</MarkdownBody> : null}
            </>
          )}
        </>
      ) : (
        <EmptyState title="这一天还没有日记" body="成篇推送过来之后，会铺在这页上。" />
      )}
    </PageBody>
  );
}
