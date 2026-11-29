import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StudyModule } from "@/components/study-module";
import { dayParts, isDayKey } from "@/lib/dates";
import { isStudyKind, studyMeta } from "@/lib/study";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ date: string; kind: string }>;
}): Promise<Metadata> {
  const { date, kind } = await params;
  if (!isDayKey(date) || !isStudyKind(kind)) return { title: "学习" };
  return { title: `${dayParts(date).full} · ${studyMeta(kind).label}` };
}

export default async function StudyKindPage({
  params,
}: {
  params: Promise<{ date: string; kind: string }>;
}) {
  const { date, kind } = await params;
  if (!isDayKey(date) || !isStudyKind(kind)) notFound();
  return <StudyModule date={date} kind={kind} />;
}
