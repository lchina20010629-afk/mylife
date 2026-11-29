import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { dayParts, isDayKey } from "@/lib/dates";
import { getDay } from "@/lib/queries";
import { firstStudyKind, studyHref } from "@/lib/study";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ date: string }>;
}): Promise<Metadata> {
  const { date } = await params;
  return { title: isDayKey(date) ? `${dayParts(date).full} · 学习` : "学习" };
}

export default async function StudyDatePage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  if (!isDayKey(date)) notFound();
  const day = await getDay(date);
  redirect(studyHref(date, firstStudyKind(day.study?.sections ?? [])));
}
