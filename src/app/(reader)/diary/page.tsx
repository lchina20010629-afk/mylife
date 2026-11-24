"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useJournal } from "@/components/journal-provider";
import { EmptyState } from "@/components/empty-state";
import { StatusPill } from "@/components/status-pill";
import { dayParts } from "@/lib/dates";
import { latestDiaries } from "@/lib/journal";
import { excerpt } from "@/lib/text";

export default function DiaryIndexPage() {
  const rows = latestDiaries(useJournal());
  const groups = new Map<string, typeof rows>();
  for (const row of rows) {
    const key = dayParts(row.date).monthKey;
    const list = groups.get(key) ?? [];
    list.push(row);
    groups.set(key, list);
  }
  return (
    <Box className="rise">
      <Typography component="h1" sx={{ mb: 3, fontSize: 34, fontWeight: 650, letterSpacing: "-0.03em" }}>
        日记
      </Typography>
      {rows.length === 0 ? (
        <EmptyState title="日记还是空白的" body="机器人推送之后，会按天出现在这里。" />
      ) : (
        <Box sx={{ display: "grid", gap: 3 }}>
          {[...groups.entries()].map(([key, items]) => (
            <Box key={key}>
              <Typography sx={{ mb: 1.25, color: "text.secondary", fontSize: 13 }}>
                {dayParts(items[0].date).monthLabel}
              </Typography>
              <Box sx={{ display: "grid", gap: 1.25 }}>
                {items.map((item) => {
                  const label = dayParts(item.date);
                  const status = item.status === "final" ? "final" : "draft";
                  return (
                    <Link key={item.date} href={`/diary/${item.date}`} className="tap">
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: "20px",
                          bgcolor: "background.paper",
                          boxShadow: "0 10px 30px rgba(28, 25, 21, 0.05)",
                        }}
                      >
                        <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
                          <Typography sx={{ fontWeight: 650 }}>
                            {label.title}
                            <Typography component="span" sx={{ ml: 1, color: "text.secondary", fontWeight: 500 }}>
                              {label.weekday}
                            </Typography>
                          </Typography>
                          <StatusPill status={status} />
                        </Box>
                        <Typography sx={{ mt: 1, color: "text.secondary", lineHeight: 1.7 }}>
                          {item.title || excerpt(item.body) || "这一天"}
                        </Typography>
                      </Box>
                    </Link>
                  );
                })}
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
