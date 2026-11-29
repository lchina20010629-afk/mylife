"use client";

import { ViewTransition, type ReactNode } from "react";

const motion = {
  "nav-forward": "nav-forward",
  "nav-back": "nav-back",
  "nav-fade": "nav-fade",
  default: "nav-fade",
} as const;

export function PageBody({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter={motion} exit={motion} default="nav-fade">
      <div className="page">{children}</div>
    </ViewTransition>
  );
}
