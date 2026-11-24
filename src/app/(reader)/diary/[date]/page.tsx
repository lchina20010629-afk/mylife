import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dayParts, isDayKey } from "@/lib/dates";
import { DiaryArticle } from "./article";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ date: string }>;
}): Promise<Metadata> {
  const { date } = await params;
  return { title: isDayKey(date) ? `${dayParts(date).full} · 日记` : "日记" };
}

export default async function DiaryPage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  if (!isDayKey(date)) notFound();
  return <DiaryArticle date={date} />;
}
