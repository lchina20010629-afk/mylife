import Link from "next/link";
import type { ReactNode } from "react";

export function PageTitle({ kicker, title }: { kicker?: string; title: string }) {
  return (
    <header className="page-title">
      {kicker ? <p className="kicker">{kicker}</p> : null}
      <h1>{title}</h1>
    </header>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <h2 className="section-label">{children}</h2>;
}

export function CardLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="card-link tap" transitionTypes={["nav-forward"]}>
      <article className="card">{children}</article>
    </Link>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return <article className="card">{children}</article>;
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="back" transitionTypes={["nav-back"]}>
      {children}
    </Link>
  );
}
