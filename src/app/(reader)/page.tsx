"use client";

import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useJournal } from "@/components/journal-provider";
import { EmptyState } from "@/components/empty-state";
import { StatusPill } from "@/components/status-pill";
import { TimeBar } from "@/components/time-bar";
import { dayParts, formatClock, todayInBeijing } from "@/lib/dates";
import { dayFromJournal } from "@/lib/journal";
import { excerpt } from "@/lib/text";

export default function TodayPage() {
  const today = todayInBeijing();
  const day = dayFromJournal(useJournal(), today);
  const label = dayParts(today);
  return (
    <Box className="rise">
      <Typography sx={{ color: "text.secondary", fontSize: 13, letterSpacing: "0.06em" }}>
        {label.full} · {label.weekday}
      </Typography>
      <Typography component="h1" sx={{ mt: 0.5, mb: 3, fontSize: 34, fontWeight: 650, letterSpacing: "-0.03em" }}>
        今日
      </Typography>

      <Typography sx={{ mb: 1, color: "text.secondary", fontSize: 13 }}>日记</Typography>
      {day.diary ? (
        <Link href={`/diary/${today}`} className="tap">
          <Box
            sx={{
              p: 2,
              borderRadius: "20px",
              bgcolor: "background.paper",
              boxShadow: "0 10px 30px rgba(28, 25, 21, 0.05)",
            }}
          >
            <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, alignItems: "center" }}>
              <Typography sx={{ fontWeight: 650 }}>{day.diary.title || "这一天"}</Typography>
              <StatusPill status={day.diary.status} />
            </Box>
            <Typography sx={{ mt: 1.25, color: "text.secondary", lineHeight: 1.7 }}>
              {excerpt(day.diary.body) || "这篇日记还没有正文。"}
            </Typography>
          </Box>
        </Link>
      ) : (
        <EmptyState
          title="尚未成篇"
          body={day.messages.length ? "素材已经在，成篇推送过来之后会出现在这里。" : "今天还没有消息。"}
        />
      )}

      {day.messages.length > 0 ? (
        <Accordion disableGutters elevation={0} sx={{ mt: 1.5, bgcolor: "transparent", "&:before": { display: "none" } }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ px: 0.5 }}>
            <Typography sx={{ color: "text.secondary" }}>素材 · {day.messages.length}</Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ px: 0.5, pt: 0 }}>
            <Box sx={{ display: "grid", gap: 1.5 }}>
              {day.messages.map((message) => (
                <Box key={message.externalId}>
                  <Typography sx={{ fontSize: 12, color: "text.secondary" }}>{formatClock(message.sentAt)}</Typography>
                  <Typography sx={{ whiteSpace: "pre-wrap", lineHeight: 1.7, overflowWrap: "anywhere" }}>
                    {message.text}
                  </Typography>
                </Box>
              ))}
            </Box>
          </AccordionDetails>
        </Accordion>
      ) : null}

      <Typography sx={{ mt: 3.5, mb: 1, color: "text.secondary", fontSize: 13 }}>学习</Typography>
      {day.study ? (
        <Link href={`/study/${today}`} className="tap">
          <Box
            sx={{
              p: 2,
              borderRadius: "20px",
              bgcolor: "background.paper",
              boxShadow: "0 10px 30px rgba(28, 25, 21, 0.05)",
            }}
          >
            <Typography sx={{ mb: 1.5, fontWeight: 650 }}>{day.study.totalMinutes} 分钟</Typography>
            <TimeBar sections={day.study.sections} />
          </Box>
        </Link>
      ) : (
        <EmptyState title="功课还没送来" body="早上的学习资料推送过来之后，会按四段排在这里。" />
      )}
    </Box>
  );
}
