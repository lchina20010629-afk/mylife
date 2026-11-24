import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

export function EmptyState({ title, body }: { title: string; body?: string }) {
  return (
    <Box sx={{ px: 0.5, py: 2.5 }}>
      <Typography sx={{ fontSize: 18, fontWeight: 600 }}>{title}</Typography>
      {body ? (
        <Typography sx={{ mt: 1, color: "text.secondary", lineHeight: 1.75 }}>{body}</Typography>
      ) : null}
    </Box>
  );
}

