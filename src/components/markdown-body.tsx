"use client";

import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import { DiaryAssetImage } from "@/components/diary-asset-image";
import { SayButton } from "@/components/speak";
import { sayLangFromHref } from "@/lib/say";

function urlTransform(url: string) {
  if (url.startsWith("diary-asset:")) return url;
  return defaultUrlTransform(url);
}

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
        urlTransform={urlTransform}
        components={{
          img: ({ src, alt }) => {
            const label = alt ?? "";
            if (typeof src === "string" && src.startsWith("diary-asset:")) {
              return <DiaryAssetImage src={src} alt={label} />;
            }
            return <img src={src} alt={label} loading="lazy" decoding="async" referrerPolicy="no-referrer" />;
          },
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
