"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExportJournalButton } from "@/components/export-journal";
import { LogoutButton } from "@/components/logout-button";
import { ThemeSwitcher } from "@/components/theme-switcher";

export function SiteHeader() {
  const pathname = usePathname();
  const diary = pathname.startsWith("/diary");
  return (
    <header className="site-header">
      <Link href="/" className="wordmark" transitionTypes={["nav-fade"]}>
        生活
      </Link>
      <div className="header-actions">
        {diary ? (
          <>
            <ExportJournalButton />
            <LogoutButton />
          </>
        ) : null}
        <ThemeSwitcher />
      </div>
    </header>
  );
}
