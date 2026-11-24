import Box from "@mui/material/Box";
import { Suspense } from "react";
import { BottomNav } from "@/components/bottom-nav";
import { ExportJournalButton } from "@/components/export-journal";
import { JournalProvider } from "@/components/journal-provider";
import { requireUser } from "@/lib/auth";
import { readJournalFile } from "@/lib/queries";
import { logout } from "./actions";
import Loading from "./loading";

export const instant = false;

export default function ReaderLayout({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ minHeight: "100dvh", bgcolor: "background.default" }}>
      <Box
        sx={{
          width: "100%",
          maxWidth: 720,
          mx: "auto",
          minHeight: "100dvh",
          px: 2.5,
          pt: "calc(18px + env(safe-area-inset-top))",
          pb: "calc(92px + env(safe-area-inset-bottom))",
        }}
      >
        <Suspense fallback={<Loading />}>
          <Archive>{children}</Archive>
        </Suspense>
      </Box>
      <Suspense fallback={null}>
        <BottomNav />
      </Suspense>
    </Box>
  );
}

async function Archive({ children }: { children: React.ReactNode }) {
  await requireUser();
  const journal = await readJournalFile();
  return (
    <JournalProvider initial={journal}>
      <Box
        component="header"
        sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.5, gap: 2 }}
      >
        <Box sx={{ color: "primary.main", letterSpacing: "0.22em", fontSize: 13, fontWeight: 600 }}>生活</Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <ExportJournalButton />
          <Box component="form" action={logout}>
            <Box
              component="button"
              type="submit"
              sx={{
                border: 0,
                background: "transparent",
                color: "text.secondary",
                font: "inherit",
                fontSize: 13,
                py: 1,
                cursor: "pointer",
              }}
            >
              退出
            </Box>
          </Box>
        </Box>
      </Box>
      {children}
    </JournalProvider>
  );
}
