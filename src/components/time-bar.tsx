import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { STUDY_KINDS, type StudySection } from "@/lib/study";

const tones = ["#9C3B2E", "rgba(156, 59, 46, 0.72)", "rgba(156, 59, 46, 0.48)", "rgba(156, 59, 46, 0.28)"];

export function TimeBar({ sections }: { sections: Pick<StudySection, "kind" | "minutes">[] }) {
  return (
    <Box>
      <Box sx={{ display: "flex", height: 8, gap: "3px" }}>
        {STUDY_KINDS.map((meta, index) => {
          const section = sections.find((item) => item.kind === meta.kind);
          return (
            <Box
              key={meta.kind}
              sx={{
                flex: section?.minutes || 0.35,
                borderRadius: 999,
                bgcolor: section ? tones[index] : "rgba(28, 25, 21, 0.08)",
              }}
            />
          );
        })}
      </Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, mt: 1 }}>
        {STUDY_KINDS.map((meta) => {
          const section = sections.find((item) => item.kind === meta.kind);
          return (
            <Typography key={meta.kind} sx={{ fontSize: 12, color: "text.secondary" }}>
              {meta.label}
              {section ? ` ${section.minutes}′` : ""}
            </Typography>
          );
        })}
      </Box>
    </Box>
  );
}
