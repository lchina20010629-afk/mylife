import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { hasValidSession } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const instant = false;

export default function LoginPage() {
  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 3,
        pb: "env(safe-area-inset-bottom)",
      }}
    >
      <Box sx={{ width: "100%", maxWidth: 400 }}>
        <Typography sx={{ color: "primary.main", letterSpacing: "0.28em", fontSize: 12, fontWeight: 600 }}>
          MY LIFE
        </Typography>
        <Typography component="h1" sx={{ mt: 1, fontSize: 40, fontWeight: 650, letterSpacing: "-0.03em" }}>
          生活
        </Typography>
        <Typography sx={{ mt: 1, mb: 4, color: "text.secondary" }}>日记与每日所学</Typography>
        <Suspense fallback={<Typography color="text.secondary">正在打开</Typography>}>
          <LoginGate />
        </Suspense>
      </Box>
    </Box>
  );
}

async function LoginGate() {
  if (await hasValidSession()) redirect("/");
  return <LoginForm />;
}
