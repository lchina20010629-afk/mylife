import "server-only";

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { connection } from "next/server";
import {
  dateFromContentPath,
  parseDiaryFile,
  parseMessagesFile,
  parseNewsFile,
  parseStudyFile,
} from "@/lib/archive-format";
import { emptyJournal, type JournalFile } from "@/lib/journal";

const contentRoot = path.join(process.cwd(), "content");

export async function readJournal() {
  await connection();
  return readFilesystem();
}

async function readFilesystem(): Promise<JournalFile> {
  const journal = emptyJournal();
  await readLocalDir(path.join(contentRoot, "messages"), async (filePath, text) => {
    const date = dateFromContentPath(filePath);
    if (!date) return;
    journal.messages.push(...parseMessagesFile(text, date));
  });
  await readLocalDir(path.join(contentRoot, "diary"), async (filePath, text) => {
    const date = dateFromContentPath(filePath);
    if (!date) return;
    journal.diaries.push(parseDiaryFile(text, date));
  });
  await readLocalDir(path.join(contentRoot, "study"), async (filePath, text) => {
    const date = dateFromContentPath(filePath);
    if (!date) return;
    journal.studies.push(parseStudyFile(text, date));
  });
  await readLocalDir(path.join(contentRoot, "news"), async (filePath, text) => {
    const date = dateFromContentPath(filePath);
    if (!date) return;
    journal.news.push(parseNewsFile(text, date));
  });
  journal.messages.sort((a, b) => Date.parse(a.sentAt) - Date.parse(b.sentAt));
  journal.diaries.sort((a, b) => b.date.localeCompare(a.date) || b.revision - a.revision);
  journal.studies.sort((a, b) => b.date.localeCompare(a.date));
  journal.news.sort((a, b) => b.date.localeCompare(a.date));
  return journal;
}

async function readLocalDir(directory: string, visit: (filePath: string, text: string) => Promise<void> | void) {
  let names: string[] = [];
  try {
    names = await readdir(directory);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
  }
  for (const name of names) {
    if (!name.endsWith(".json") && !name.endsWith(".md")) continue;
    if (name.toLowerCase() === "readme.md") continue;
    const full = path.join(directory, name);
    const text = await readFile(full, "utf8");
    try {
      await visit(full, text);
    } catch (error) {
      console.error(`档案无法读取 ${path.relative(process.cwd(), full)}`, error);
    }
  }
}
