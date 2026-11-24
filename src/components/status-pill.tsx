import Box from "@mui/material/Box";

export function StatusPill({ status }: { status: "draft" | "final" }) {
  const draft = status === "draft";
  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        px: 1,
        py: 0.25,
        borderRadius: 999,
        fontSize: 12,
        letterSpacing: "0.04em",
        color: draft ? "#9C3B2E" : "#5C564E",
        bgcolor: draft ? "rgba(156, 59, 46, 0.1)" : "rgba(28, 25, 21, 0.06)",
      }}
    >
      {draft ? "待确认" : "已入册"}
    </Box>
  );
}
