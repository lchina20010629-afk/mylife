import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dayParts, isDayKey } from "@/lib/dates";
import { StudyArticle } from "./article";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ date: string }>;
}): Promise<Metadata> {
  const { date } = await params;
  return { title: isDayKey(date) ? `${dayParts(date).full} · 学习` : "学习" };
}

export default async function StudyPage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  if (!isDayKey(date)) notFound();
  return <StudyArticle date={date} />;
}
