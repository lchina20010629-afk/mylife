"use client";

import { clearDiaryKeyCache } from "@/lib/diary-crypto";

const storageKey = "mylife-diary-password";

let password = "";
const listeners = new Set<() => void>();

function readStorage() {
  try {
    return sessionStorage.getItem(storageKey) ?? "";
  } catch {
    return "";
  }
}

function publish() {
  for (const listener of listeners) listener();
}

export function rememberDiaryPassword(value: string) {
  password = value;
  try {
    if (value) sessionStorage.setItem(storageKey, value);
    else sessionStorage.removeItem(storageKey);
  } catch {
    // 这个标签页记不住口令时，仍留在内存里，直到刷新。
  }
  publish();
}

export function forgetDiaryPassword() {
  clearDiaryKeyCache();
  rememberDiaryPassword("");
}

export function getDiaryPassword() {
  if (!password) password = readStorage();
  return password;
}

export function getDiaryPasswordServer() {
  return "";
}

export function subscribeDiaryPassword(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
