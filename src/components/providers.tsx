"use client";

import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { useEffect } from "react";
import { ServiceWorkerUpdate } from "@/components/sw-update";
import { bootTheme } from "@/lib/theme-client";
import theme from "@/theme";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    bootTheme();
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      bootTheme();
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return (
    <AppRouterCacheProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
        <ServiceWorkerUpdate />
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
