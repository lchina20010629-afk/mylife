import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dayParts, isDayKey } from "@/lib/dates";
import { NewsArticle } from "./article";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ date: string }>;
}): Promise<Metadata> {
  const { date } = await params;
  return { title: isDayKey(date) ? `${dayParts(date).full} · 简报` : "简报" };
}

export default async function NewsPage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  if (!isDayKey(date)) notFound();
  return <NewsArticle date={date} />;
}
