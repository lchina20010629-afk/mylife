import { isJournalFile, type JournalFile } from "@/lib/journal";

const databaseName = "mylife";
const storeName = "journal";

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(storeName)) request.result.createObjectStore(storeName);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadLocalJournal() {
  const database = await openDatabase();
  return new Promise<JournalFile | null>((resolve, reject) => {
    const request = database.transaction(storeName).objectStore(storeName).get("current");
    request.onsuccess = () => resolve(isJournalFile(request.result) ? request.result : null);
    request.onerror = () => reject(request.error);
  });
}

export async function saveLocalJournal(journal: JournalFile) {
  const database = await openDatabase();
  return new Promise<void>((resolve, reject) => {
    const request = database.transaction(storeName, "readwrite").objectStore(storeName).put(journal, "current");
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export function downloadJournal(journal: JournalFile) {
  const blob = new Blob([JSON.stringify(journal, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "journal.json";
  link.click();
  URL.revokeObjectURL(url);
}
