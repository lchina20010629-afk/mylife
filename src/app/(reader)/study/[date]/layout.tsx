import { notFound } from "next/navigation";
import { StudyChrome } from "@/components/study-chrome";
import { isDayKey } from "@/lib/dates";

export default async function StudyDateLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  if (!isDayKey(date)) notFound();
  return (
    <>
      <StudyChrome date={date} />
      {children}
    </>
  );
}
