import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { hasValidSession } from "@/lib/auth";
import { safeNext } from "@/lib/safe-next";
import { LoginForm } from "./login-form";

export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const next = safeNext((await searchParams).next);
  return (
    <div className="login-screen">
      <header className="site-header">
        <p className="wordmark">生活</p>
        <ThemeSwitcher />
      </header>
      <div className="login-panel">
        <p className="kicker">DIARY</p>
        <h1>日记</h1>
        <p className="lede">新闻和学习不用口令。日记锁在这里。</p>
        <Suspense fallback={<p className="lede">正在打开</p>}>
          <LoginGate next={next} />
        </Suspense>
      </div>
    </div>
  );
}

async function LoginGate({ next }: { next: string }) {
  if (await hasValidSession()) redirect(next);
  return <LoginForm next={next} />;
}
