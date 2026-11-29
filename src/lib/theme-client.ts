"use client";

import { THEME_COLORS, THEME_STORAGE_KEY, isThemeChoice, resolveTheme, type ThemeChoice } from "@/lib/themes";

let choice: ThemeChoice = "system";
const listeners = new Set<() => void>();

export function subscribeTheme(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getThemeChoice() {
  return choice;
}

export function getThemeServerChoice(): ThemeChoice {
  return "system";
}

function paint(next: ThemeChoice) {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const resolved = resolveTheme(next, prefersDark);
  const root = document.documentElement;
  root.dataset.theme = resolved;
  root.dataset.themeChoice = next;
  root.style.colorScheme = resolved === "luxe" ? "dark" : "light";
  const color = THEME_COLORS[resolved];
  for (const node of document.querySelectorAll('meta[name="theme-color"]')) {
    node.setAttribute("content", color);
  }
}

function publish() {
  for (const listener of listeners) listener();
}

export function setThemeChoice(next: ThemeChoice) {
  choice = next;
  localStorage.setItem(THEME_STORAGE_KEY, next);
  paint(next);
  publish();
}

export function bootTheme() {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    choice = isThemeChoice(stored) ? stored : "system";
  } catch {
    choice = "system";
  }
  paint(choice);
  publish();
}
