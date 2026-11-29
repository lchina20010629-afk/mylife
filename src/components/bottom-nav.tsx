"use client";

import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import TodayOutlinedIcon from "@mui/icons-material/TodayOutlined";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "今日", icon: TodayOutlinedIcon },
  { href: "/news", label: "简报", icon: ArticleOutlinedIcon },
  { href: "/study", label: "学习", icon: SchoolOutlinedIcon },
  { href: "/diary", label: "日记", icon: MenuBookOutlinedIcon },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="tabbar" aria-label="主要">
      {items.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={active ? "tab active" : "tab"}
            aria-current={active ? "page" : undefined}
            transitionTypes={["nav-fade"]}
          >
            <Icon className="tab-icon" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
