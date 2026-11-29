"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useJournal } from "@/components/journal-provider";
import { BackLink } from "@/components/ui";
import { dayParts } from "@/lib/dates";
import { dayFromJournal } from "@/lib/journal";
import { STUDY_KINDS, isStudyKind, studyHref, type StudyKind } from "@/lib/study";

export function StudyChrome({ date }: { date: string }) {
  const day = dayFromJournal(useJournal(), date);
  const label = dayParts(date);
  const kind = kindFromPath(usePathname(), date);
  const sections = day.study?.sections ?? [];
  return (
    <div className="study-chrome">
      <BackLink href="/study">返回学习</BackLink>
      <nav className="module-switch" aria-label="切换今天的学习">
        {STUDY_KINDS.map((meta) => {
          const section = sections.find((item) => item.kind === meta.kind);
          const active = meta.kind === kind;
          const minutes = section ? `${section.minutes} 分钟` : "未到";
          const detail = meta.level ? `${meta.level} · ${minutes}` : minutes;
          return (
            <Link
              key={meta.kind}
              href={studyHref(date, meta.kind)}
              className={active ? "module-tab on" : "module-tab"}
              aria-current={active ? "page" : undefined}
              prefetch={true}
              transitionTypes={["nav-fade"]}
            >
              <span className="module-tab-name">{meta.label}</span>
              <span className="module-tab-meta">{detail}</span>
            </Link>
          );
        })}
      </nav>
      <p className="study-day">
        {label.full} · {label.weekday}
        {day.study ? ` · 共 ${day.study.totalMinutes} 分钟` : ""}
      </p>
    </div>
  );
}

function kindFromPath(pathname: string, date: string): StudyKind | null {
  const prefix = `/study/${date}/`;
  if (!pathname.startsWith(prefix)) return null;
  const kind = pathname.slice(prefix.length).split("/")[0] ?? "";
  return isStudyKind(kind) ? kind : null;
}
