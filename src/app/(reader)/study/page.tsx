"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useJournal } from "@/components/journal-provider";
import { EmptyState } from "@/components/empty-state";
import { TimeBar } from "@/components/time-bar";
import { dayParts } from "@/lib/dates";

export default function StudyIndexPage() {
  const rows = [...useJournal().studies].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <Box className="rise">
      <Typography component="h1" sx={{ mb: 3, fontSize: 34, fontWeight: 650, letterSpacing: "-0.03em" }}>
        学习
      </Typography>
      {rows.length === 0 ? (
        <EmptyState title="还没有功课" body="每天的四段学习推送过来之后，会留在这里。" />
      ) : (
        <Box sx={{ display: "grid", gap: 1.25 }}>
          {rows.map((row) => {
            const label = dayParts(row.date);
            return (
              <Link key={row.date} href={`/study/${row.date}`} className="tap">
                <Box
                  sx={{
                    p: 2,
                    borderRadius: "20px",
                    bgcolor: "background.paper",
                    boxShadow: "0 10px 30px rgba(28, 25, 21, 0.05)",
                  }}
                >
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
                    <Typography sx={{ fontWeight: 650 }}>
                      {label.title}
                      <Typography component="span" sx={{ ml: 1, color: "text.secondary", fontWeight: 500 }}>
                        {label.weekday}
                      </Typography>
                    </Typography>
                    <Typography sx={{ color: "text.secondary" }}>{row.totalMinutes} 分钟</Typography>
                  </Box>
                  <TimeBar sections={row.sections} />
                </Box>
              </Link>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
