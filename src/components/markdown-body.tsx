"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { SayButton } from "@/components/speak";
import { sayLangFromHref } from "@/lib/say";

export function MarkdownBody({
  children,
  variant = "body",
}: {
  children: string;
  variant?: "body" | "thai" | "english";
}) {
  const className = variant === "thai" ? "md thai" : variant === "english" ? "md english" : "md";
  return (
    <div className={className}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          img: ({ src, alt }) => (
            <img src={src} alt={alt ?? ""} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
          ),
          a: ({ href, children: label }) => {
            const lang = sayLangFromHref(href);
            if (lang) return <SayButton lang={lang}>{label}</SayButton>;
            return (
              <a href={href} rel="noreferrer" target={href?.startsWith("http") ? "_blank" : undefined}>
                {label}
              </a>
            );
          },
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
