import "server-only";

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { emptyJournal, isJournalFile, type JournalFile } from "@/lib/journal";

const filePath = path.join(process.cwd(), "data", "journal.json");

const globalStore = globalThis as unknown as {
  journalMemory?: JournalFile;
  journalChain?: Promise<unknown>;
};

function remember(journal: JournalFile) {
  globalStore.journalMemory = journal;
  return journal;
}

export async function readJournal(): Promise<JournalFile> {
  if (globalStore.journalMemory) return structuredClone(globalStore.journalMemory);
  try {
    const parsed: unknown = JSON.parse(await readFile(filePath, "utf8"));
    if (!isJournalFile(parsed)) return remember(emptyJournal());
    return remember(structuredClone(parsed));
  } catch {
    return remember(emptyJournal());
  }
}

async function persist(journal: JournalFile) {
  remember(journal);
  try {
    const directory = path.dirname(filePath);
    await mkdir(directory, { recursive: true });
    const temporary = `${filePath}.tmp`;
    await writeFile(temporary, JSON.stringify(journal, null, 2));
    await rename(temporary, filePath);
  } catch (error) {
    console.error("日记文件没有写入磁盘，这一份只留在当前进程里", error);
  }
}

export async function updateJournal<T>(change: (journal: JournalFile) => { journal: JournalFile; result: T }) {
  const previous = globalStore.journalChain ?? Promise.resolve();
  const run = previous.then(async () => {
    const current = await readJournal();
    const next = change(structuredClone(current));
    await persist(next.journal);
    return next.result;
  });
  globalStore.journalChain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}
