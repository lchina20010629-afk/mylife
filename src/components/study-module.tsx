"use client";

import { useRef } from "react";
import { useJournal } from "@/components/journal-provider";
import { MarkdownBody } from "@/components/markdown-body";
import { PageBody } from "@/components/page-body";
import { PlaySectionButton, SayButton } from "@/components/speak";
import { EmptyState } from "@/components/empty-state";
import { dayFromJournal } from "@/lib/journal";
import { SAY_LANG } from "@/lib/say";
import {
  TONE_LABEL,
  THAI_TONES,
  studyMeta,
  type EnglishLine,
  type StudyKind,
  type StudySection,
  type ThaiItem,
} from "@/lib/study";

export function StudyModule({ date, kind }: { date: string; kind: StudyKind }) {
  const day = dayFromJournal(useJournal(), date);
  const meta = studyMeta(kind);
  const section = day.study?.sections.find((item) => item.kind === kind);
  return (
    <PageBody>
      {!day.study ? (
        <EmptyState title="这一天还没有功课" body="四段学习送来之后，可以从上面切换。" />
      ) : !section ? (
        <EmptyState title="这一段还没送来" body={`${meta.label}会单独放在这一页。`} />
      ) : (
        <Lesson kind={kind} section={section} />
      )}
    </PageBody>
  );
}

function Lesson({ kind, section }: { kind: StudyKind; section: StudySection }) {
  return (
    <article className="module-lesson">
      <header className="page-title lesson-title">
        <p className="kicker">{section.minutes} 分钟</p>
        <h1>{section.title}</h1>
      </header>
      {kind === "english" && section.phrases && section.example ? (
        <EnglishLesson section={section} />
      ) : kind === "thai" && section.items ? (
        <ThaiLesson section={section} />
      ) : (
        <ProseLesson kind={kind} section={section} />
      )}
    </article>
  );
}

function ProseLesson({ kind, section }: { kind: StudyKind; section: StudySection }) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const spoken = kind === "english" || kind === "thai";
  return (
    <div ref={scopeRef} className="lesson-prose">
      {spoken ? <PlaySectionButton kind={kind} body={section.body} scopeRef={scopeRef} /> : null}
      <MarkdownBody variant={kind === "thai" ? "thai" : kind === "english" ? "english" : "body"}>{section.body}</MarkdownBody>
    </div>
  );
}

function EnglishLesson({ section }: { section: StudySection }) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const phrases = section.phrases ?? [];
  const example = section.example;
  if (!example) return null;
  return (
    <div ref={scopeRef} className="lesson-stack">
      {section.aside ? <p className="lesson-aside">{section.aside}</p> : null}
      <PlaySectionButton kind="english" body={section.body} scopeRef={scopeRef} enabled />
      <p className="lesson-label">今日表达</p>
      {phrases.map((phrase, index) => (
        <EnglishCard key={phrase.text} index={index + 1} line={phrase} />
      ))}
      <p className="lesson-label">例句</p>
      <EnglishCard line={example} kicker="整句" />
      {section.practice || section.drill ? (
        <section className="lesson-practice">
          <p className="lesson-label">小练习</p>
          {section.practice ? <p>{section.practice}</p> : null}
          {section.drill ? <EnglishCard line={section.drill} /> : null}
        </section>
      ) : null}
    </div>
  );
}

function EnglishCard({ line, index, kicker }: { line: EnglishLine; index?: number; kicker?: string }) {
  return (
    <section className="lesson-card">
      {index ? <p className="phrase-index">{index}</p> : null}
      {kicker ? <p className="phrase-index">{kicker}</p> : null}
      <SayButton lang={SAY_LANG.en} variant="lesson" textClassName="latin-phrase">
        {line.text}
      </SayButton>
      <p className="ipa" lang={SAY_LANG.en}>
        {line.ipa}
      </p>
      <p className="phrase-meaning">{line.meaning}</p>
      {line.note ? <p className="phrase-note">{line.note}</p> : null}
    </section>
  );
}

function ThaiLesson({ section }: { section: StudySection }) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const items = section.items ?? [];
  const asideAt = items.findIndex((item) => item.speaker);
  return (
    <div ref={scopeRef} className="lesson-stack">
      <ul className="tone-legend" aria-label="五个声调">
        {THAI_TONES.map((tone) => (
          <li key={tone} className={`tone-${tone}`}>
            <span>{TONE_LABEL[tone].en}</span>
            <small>{TONE_LABEL[tone].zh}</small>
          </li>
        ))}
      </ul>
      <PlaySectionButton kind="thai" body={section.body} scopeRef={scopeRef} enabled />
      {asideAt < 0 && section.aside ? <p className="lesson-aside">{section.aside}</p> : null}
      {items.map((item, index) => (
        <div className="thai-block" key={`${item.script}-${index}`}>
          {index === asideAt && section.aside ? <p className="lesson-aside">{section.aside}</p> : null}
          <ThaiCard item={item} />
        </div>
      ))}
      {section.practice ? (
        <section className="lesson-practice">
          <p className="lesson-label">小练习</p>
          <p>{section.practice}</p>
        </section>
      ) : null}
    </div>
  );
}

function ThaiCard({ item }: { item: ThaiItem }) {
  const speaker = item.speaker === "male" ? "男生说" : item.speaker === "female" ? "女生说" : null;
  return (
    <section className="lesson-card thai-card">
      <div className="thai-card-top">
        {speaker ? <p className="speaker-badge">{speaker}</p> : null}
        <SayButton lang="th-TH" variant="lesson" textClassName="thai-script">
          {item.script}
        </SayButton>
      </div>
      <p className="thai-reading" aria-hidden="true">
        {item.syllables.map((syllable, index) => (
          <span key={`${syllable.roman}-${index}`}>
            {index > 0 ? <span className="thai-hyphen">-</span> : null}
            <span className={`tone-${syllable.tone}`}>{syllable.roman}</span>
          </span>
        ))}
      </p>
      <ol className="syllables">
        {item.syllables.map((syllable, index) => (
          <li key={`${syllable.roman}-${index}`} className={`syl tone-${syllable.tone}`}>
            <span className="syl-roman">{syllable.roman}</span>
            <span className="syl-tone">
              {TONE_LABEL[syllable.tone].zh}
              <small>{TONE_LABEL[syllable.tone].en}</small>
            </span>
          </li>
        ))}
      </ol>
      <p className="phrase-meaning">{item.meaning}</p>
      {item.note ? <p className="phrase-note">{item.note}</p> : null}
    </section>
  );
}
