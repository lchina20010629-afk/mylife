"use client";

import { useJournal } from "@/components/journal-provider";
import { PageBody } from "@/components/page-body";
import { CardLink, PageTitle, SectionLabel } from "@/components/ui";
import { EmptyState } from "@/components/empty-state";
import { TimeBar } from "@/components/time-bar";
import { dayParts, formatClock, todayInBeijing } from "@/lib/dates";
import { dayFromJournal } from "@/lib/journal";
import { firstStudyKind, studyHref } from "@/lib/study";
import { excerpt } from "@/lib/text";

export default function TodayPage() {
  const today = todayInBeijing();
  const day = dayFromJournal(useJournal(), today);
  const label = dayParts(today);
  const newsExcerpt = day.news ? excerpt(day.news.body || day.news.sections.map((section) => section.body).join(" ")) : "";
  return (
    <PageBody>
      <PageTitle kicker={`${label.full} · ${label.weekday}`} title="今日" />

      <SectionLabel>简报</SectionLabel>
      {day.news ? (
        <CardLink href={`/news/${today}`}>
          <div className="card-top">
            <h3 className="card-title">{day.news.title}</h3>
            <p className="card-meta">今日</p>
          </div>
          {newsExcerpt ? <p className="excerpt">{newsExcerpt}</p> : null}
        </CardLink>
      ) : (
        <EmptyState title="简报还没到" body="国际、Web3 和马来西亚的新闻送来之后，会放在这里。" />
      )}

      <SectionLabel>学习</SectionLabel>
      {day.study ? (
        <CardLink href={studyHref(today, firstStudyKind(day.study.sections))}>
          <div className="card-top">
            <h3 className="card-title">今日功课</h3>
            <p className="card-meta">{day.study.totalMinutes} 分钟</p>
          </div>
          <div style={{ marginTop: 14 }}>
            <TimeBar sections={day.study.sections} />
          </div>
        </CardLink>
      ) : (
        <EmptyState title="功课还没送来" body="早上的四段学习推送过来之后，会排在这里。" />
      )}

      {day.messages.length > 0 ? (
        <details className="fold">
          <summary>素材 · {day.messages.length}</summary>
          {day.messages.map((message) => (
            <div className="note" key={message.externalId}>
              <time dateTime={message.sentAt}>{formatClock(message.sentAt)}</time>
              <p>{message.text}</p>
            </div>
          ))}
        </details>
      ) : null}
    </PageBody>
  );
}
