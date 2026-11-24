"use client";

import ReactMarkdown from "react-markdown";

export function MarkdownBody({
  children,
  variant = "body",
}: {
  children: string;
  variant?: "body" | "thai";
}) {
  return (
    <div className={variant === "thai" ? "md thai" : "md"}>
      <ReactMarkdown
        components={{
          a: ({ href, children: label }) => (
            <a href={href} rel="noreferrer" target={href?.startsWith("http") ? "_blank" : undefined}>
              {label}
            </a>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
