"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { parseDiaryAssetSrc } from "@/lib/diary-asset-ref";
import { decryptDiaryAsset, type DiaryAssetCipher } from "@/lib/diary-crypto";
import { getDiaryPassword, getDiaryPasswordServer, subscribeDiaryPassword } from "@/lib/diary-session";

export function DiaryAssetImage({ src, alt }: { src: string; alt: string }) {
  const password = useSyncExternalStore(subscribeDiaryPassword, getDiaryPassword, getDiaryPasswordServer);
  const [view, setView] = useState<{
    src: string;
    password: string;
    status: "loading" | "ready" | "error";
    url?: string;
  }>({ src, password: "", status: "loading" });

  useEffect(() => {
    if (!password) return;
    const parsed = parseDiaryAssetSrc(src);
    if (!parsed) return;
    let cancelled = false;
    let objectUrl = "";
    (async () => {
      try {
        const response = await fetch(`/api/diary-assets/${parsed.date}/${parsed.name}`);
        if (!response.ok) throw new Error("missing");
        const asset = (await response.json()) as DiaryAssetCipher;
        const blob = await decryptDiaryAsset(asset, password);
        objectUrl = URL.createObjectURL(blob);
        if (cancelled) {
          URL.revokeObjectURL(objectUrl);
          objectUrl = "";
          return;
        }
        setView({ src, password, status: "ready", url: objectUrl });
      } catch {
        if (!cancelled) setView({ src, password, status: "error" });
      }
    })();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [password, src]);

  if (!password) return <p className="diary-asset-note">登录后可看图片</p>;
  const current = view.src === src && view.password === password;
  if (!parseDiaryAssetSrc(src) || (current && view.status === "error")) {
    return <p className="diary-asset-note">这张图片打不开</p>;
  }
  if (!current || view.status !== "ready" || !view.url) {
    return <p className="diary-asset-note">图片加载中…</p>;
  }
  return <img src={view.url} alt={alt} loading="lazy" decoding="async" referrerPolicy="no-referrer" />;
}
