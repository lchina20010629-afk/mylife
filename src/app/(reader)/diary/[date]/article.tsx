"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useJournal } from "@/components/journal-provider";
import { EmptyState } from "@/components/empty-state";
import { StatusPill } from "@/components/status-pill";
import { MarkdownBody } from "@/components/markdown-body";
import { dayParts } from "@/lib/dates";
import { dayFromJournal } from "@/lib/journal";

export function DiaryArticle({ date }: { date: string }) {
  const day = dayFromJournal(useJournal(), date);
  const label = dayParts(date);
  return (
    <Box className="rise">
      <Link href="/diary" className="back">
        返回日记
      </Link>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 2, mt: 2 }}>
        <Typography component="h1" sx={{ fontSize: 32, fontWeight: 650, letterSpacing: "-0.03em" }}>
          {label.title}
        </Typography>
        {day.diary ? <StatusPill status={day.diary.status} /> : null}
      </Box>
      <Typography sx={{ mt: 0.5, mb: 3, color: "text.secondary", fontSize: 13 }}>
        {label.full} · {label.weekday}
      </Typography>
      {day.diary ? (
        <Box sx={{ p: { xs: 0.5, sm: 1 } }}>
          {day.diary.title ? (
            <Typography sx={{ mb: 2, fontSize: 22, fontWeight: 650, fontFamily: "inherit" }}>{day.diary.title}</Typography>
          ) : null}
          <MarkdownBody>{day.diary.body}</MarkdownBody>
        </Box>
      ) : (
        <EmptyState title="这一天还没有日记" body="成篇推送过来之后，会铺在这页纸上。" />
      )}
    </Box>
  );
}
