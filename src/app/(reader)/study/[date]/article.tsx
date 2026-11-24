"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useJournal } from "@/components/journal-provider";
import { MarkdownBody } from "@/components/markdown-body";
import { dayParts } from "@/lib/dates";
import { dayFromJournal } from "@/lib/journal";
import { STUDY_KINDS } from "@/lib/study";

export function StudyArticle({ date }: { date: string }) {
  const day = dayFromJournal(useJournal(), date);
  const label = dayParts(date);
  const sections = day.study?.sections ?? [];
  return (
    <Box className="rise">
      <Link href="/study" className="back">
        返回学习
      </Link>
      <Typography component="h1" sx={{ mt: 2, fontSize: 32, fontWeight: 650, letterSpacing: "-0.03em" }}>
        {label.title}
      </Typography>
      <Typography sx={{ mt: 0.5, mb: 3, color: "text.secondary" }}>
        {label.full} · {day.study ? `${day.study.totalMinutes} 分钟` : "这一天的功课还没到"}
      </Typography>
      <Box sx={{ display: "grid", gap: 2.5 }}>
        {STUDY_KINDS.map((meta) => {
          const section = sections.find((item) => item.kind === meta.kind);
          return (
            <Box
              key={meta.kind}
              sx={{
                p: 2,
                borderRadius: "20px",
                bgcolor: "background.paper",
                boxShadow: "0 10px 30px rgba(28, 25, 21, 0.05)",
              }}
            >
              <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, alignItems: "baseline" }}>
                <Typography sx={{ fontWeight: 650, fontSize: meta.kind === "thai" ? 20 : 18 }}>
                  {meta.label}
                  {meta.level ? (
                    <Typography component="span" sx={{ ml: 1, color: "primary.main", fontSize: 13, fontWeight: 600 }}>
                      {meta.level}
                    </Typography>
                  ) : null}
                </Typography>
                {section ? (
                  <Typography sx={{ color: "text.secondary", fontSize: 13 }}>{section.minutes} 分钟</Typography>
                ) : null}
              </Box>
              {section ? (
                <Box sx={{ mt: 1.5 }}>
                  <Typography sx={{ mb: 1, fontWeight: 650, fontSize: meta.kind === "thai" ? 18 : 16 }}>
                    {section.title}
                  </Typography>
                  <MarkdownBody variant={meta.kind === "thai" ? "thai" : "body"}>{section.body}</MarkdownBody>
                </Box>
              ) : (
                <Typography sx={{ mt: 1.5, color: "text.secondary" }}>这一段还没送来</Typography>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
