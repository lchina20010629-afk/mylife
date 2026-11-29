"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { getThemeChoice, getThemeServerChoice, setThemeChoice, subscribeTheme } from "@/lib/theme-client";
import { THEME_CHOICES, type ThemeChoice } from "@/lib/themes";

export function ThemeSwitcher() {
  const choice = useSyncExternalStore(subscribeTheme, getThemeChoice, getThemeServerChoice);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open, setOpen]);

  return (
    <div className="theme-switch" ref={rootRef}>
      <button
        type="button"
        className="icon-button"
        aria-label="外观"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <Swatch choice={choice === "system" ? "system" : choice} />
      </button>
      {open ? (
        <div className="theme-pop" id={panelId} role="menu">
          <p className="theme-pop-label">外观</p>
          {THEME_CHOICES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitemradio"
              aria-checked={choice === item.id}
              className={choice === item.id ? "theme-option on" : "theme-option"}
              onClick={() => {
                setThemeChoice(item.id);
                setOpen(false);
              }}
            >
              <Swatch choice={item.id} />
              <span>
                <strong>{item.label}</strong>
                <small>{item.hint}</small>
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function Swatch({ choice }: { choice: ThemeChoice }) {
  return <span className={`swatch swatch-${choice}`} aria-hidden="true" />;
}
