"use client";

import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import TodayOutlinedIcon from "@mui/icons-material/TodayOutlined";
import BottomNavigation from "@mui/material/BottomNavigation";
import BottomNavigationAction from "@mui/material/BottomNavigationAction";
import Box from "@mui/material/Box";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function BottomNav() {
  const pathname = usePathname();
  const value = pathname.startsWith("/study") ? "/study" : pathname.startsWith("/diary") ? "/diary" : "/";

  return (
    <Box
      component="nav"
      aria-label="主要"
      sx={{
        position: "fixed",
        left: "50%",
        bottom: 0,
        transform: "translateX(-50%)",
        width: "100%",
        maxWidth: 720,
        zIndex: 10,
        pb: "env(safe-area-inset-bottom)",
        bgcolor: "rgba(246, 241, 231, 0.92)",
        backdropFilter: "blur(16px)",
        borderTop: "1px solid rgba(28, 25, 21, 0.06)",
      }}
    >
      <BottomNavigation value={value} showLabels>
        <BottomNavigationAction component={Link} href="/" value="/" label="今日" icon={<TodayOutlinedIcon />} />
        <BottomNavigationAction
          component={Link}
          href="/diary"
          value="/diary"
          label="日记"
          icon={<MenuBookOutlinedIcon />}
        />
        <BottomNavigationAction
          component={Link}
          href="/study"
          value="/study"
          label="学习"
          icon={<SchoolOutlinedIcon />}
        />
      </BottomNavigation>
    </Box>
  );
}
