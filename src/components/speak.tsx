"use client";

import VolumeUpOutlinedIcon from "@mui/icons-material/VolumeUpOutlined";
import { useEffect, useId, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { usePathname } from "next/navigation";
import { speakablePhrases, type SayLang } from "@/lib/say";
import {
  dismissHint,
  ensureVoices,
  getSpeechServerSnapshot,
  getSpeechSnapshot,
  phrasesFromButtons,
  speakPhrases,
  stopSpeaking,
  subscribeSpeech,
} from "@/lib/speech-player";

function nodeText(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (typeof node === "object" && "props" in node) {
    const props = node.props as { children?: ReactNode };
    return nodeText(props.children);
  }
  return "";
}

export function SayButton({
  lang,
  children,
  variant = "inline",
  textClassName,
}: {
  lang: SayLang;
  children: ReactNode;
  variant?: "inline" | "lesson";
  textClassName?: string;
}) {
  const id = useId();
  const text = nodeText(children).replace(/\s+/g, " ").trim();
  const snapshot = useSyncExternalStore(subscribeSpeech, getSpeechSnapshot, getSpeechServerSnapshot);
  const speaking = snapshot.status === "speaking" && snapshot.activeLang === lang && snapshot.activeText === text;
  const mine = snapshot.status === "speaking" && snapshot.owner === id;
  const lesson = variant === "lesson";

  return (
    <button
      type="button"
      className={lesson ? "say say-lesson" : "say"}
      lang={lang}
      data-lang={lang}
      data-speaking={speaking ? "true" : "false"}
      aria-pressed={speaking}
      onClick={() => {
        if (mine) {
          stopSpeaking();
          return;
        }
        if (!text) return;
        speakPhrases([{ text, lang }], id);
      }}
    >
      {lesson ? (
        <>
          <span className="sr-only">{speaking ? "停止朗读" : "朗读"} </span>
          <span className={textClassName ? `say-lesson-text ${textClassName}` : "say-lesson-text"} data-say-text>
            {children}
          </span>
          <span className="say-orb" aria-hidden="true">
            <VolumeUpOutlinedIcon className="say-icon" />
          </span>
        </>
      ) : (
        <>
          <VolumeUpOutlinedIcon className="say-icon" aria-hidden="true" />
          <span className="sr-only">朗读 </span>
          <span data-say-text>{children}</span>
        </>
      )}
    </button>
  );
}

export function PlaySectionButton({
  kind,
  body,
  scopeRef,
  enabled = false,
}: {
  kind: "english" | "thai";
  body: string;
  scopeRef: RefObject<HTMLDivElement | null>;
  enabled?: boolean;
}) {
  const phrases = speakablePhrases(body);
  const owner = `section:${kind}`;
  const snapshot = useSyncExternalStore(subscribeSpeech, getSpeechSnapshot, getSpeechServerSnapshot);
  const playing = snapshot.status === "speaking" && snapshot.owner === owner;
  if (!phrases.length && !enabled) return null;

  return (
    <button
      type="button"
      className="play-all"
      data-playing={playing ? "true" : "false"}
      aria-pressed={playing}
      onClick={() => {
        if (playing) {
          stopSpeaking();
          return;
        }
        const visible = phrasesFromButtons(scopeRef.current);
        speakPhrases(visible.length ? visible : phrases, owner);
      }}
    >
      <VolumeUpOutlinedIcon className="say-icon" aria-hidden="true" />
      {playing ? "停止" : "朗读整段"}
    </button>
  );
}

export function SpeechNotice() {
  const pathname = usePathname();
  const snapshot = useSyncExternalStore(subscribeSpeech, getSpeechSnapshot, getSpeechServerSnapshot);

  useEffect(() => {
    ensureVoices();
  }, []);

  useEffect(() => {
    return () => stopSpeaking();
  }, [pathname]);

  if (!snapshot.hint) return null;

  return (
    <div className="speech-notice" role="status">
      <p>{snapshot.hint}</p>
      <button type="button" onClick={dismissHint}>
        知道了
      </button>
    </div>
  );
}
