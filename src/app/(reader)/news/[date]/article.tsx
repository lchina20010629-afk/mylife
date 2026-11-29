"use client";

import { useJournal } from "@/components/journal-provider";
import { MarkdownBody } from "@/components/markdown-body";
import { PageBody } from "@/components/page-body";
import { BackLink, PageTitle } from "@/components/ui";
import { EmptyState } from "@/components/empty-state";
import { dayParts } from "@/lib/dates";
import { dayFromJournal } from "@/lib/journal";
import { NEWS_KINDS } from "@/lib/news";

export function NewsArticle({ date }: { date: string }) {
  const news = dayFromJournal(useJournal(), date).news;
  const label = dayParts(date);
  return (
    <PageBody>
      <BackLink href="/news">返回简报</BackLink>
      <PageTitle kicker={`${label.full} · ${label.weekday}`} title={news?.title || label.title} />
      {news ? (
        <>
          {news.body ? <div className="lede"><MarkdownBody>{news.body}</MarkdownBody></div> : null}
          {NEWS_KINDS.map((meta) => {
            const section = news.sections.find((item) => item.kind === meta.kind);
            if (!section) return null;
            return (
              <section className="news-section" key={meta.kind}>
                <h2>{section.title || meta.label}</h2>
                <MarkdownBody>{section.body}</MarkdownBody>
              </section>
            );
          })}
        </>
      ) : (
        <EmptyState title="这一天还没有简报" body="推送过来之后，三段新闻会铺在这里。" />
      )}
    </PageBody>
  );
}
