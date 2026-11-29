import { emptyJournal, normalizeJournal, publicJournal, type JournalFile, type StoredDiary } from "@/lib/journal";

const databaseName = "mylife";
const storeName = "journal";
const legacyKey = "current";
const publicKey = "public";
const diaryKey = "diary";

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

function requestToPromise<T>(request: IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function readKey(key: string) {
  const database = await openDatabase();
  return requestToPromise(database.transaction(storeName).objectStore(storeName).get(key));
}

async function writeKey(key: string, value: unknown) {
  const database = await openDatabase();
  await requestToPromise(database.transaction(storeName, "readwrite").objectStore(storeName).put(value, key));
}

async function deleteKey(key: string) {
  const database = await openDatabase();
  await requestToPromise(database.transaction(storeName, "readwrite").objectStore(storeName).delete(key));
}

function asDiaries(value: unknown): StoredDiary[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const diary = item as Partial<StoredDiary> & { title?: unknown; body?: unknown };
    if (typeof diary.title === "string" || typeof diary.body === "string") return [];
    if (typeof diary.date !== "string" || typeof diary.revision !== "number") return [];
    const cipher = diary.cipher;
    if (!cipher || cipher.version !== 1 || cipher.kdf !== "pbkdf2-sha256") return [];
    if (typeof cipher.ciphertext !== "string" || typeof cipher.salt !== "string" || typeof cipher.iv !== "string") return [];
    if (!Number.isInteger(cipher.iterations) || cipher.iterations < 210_000) return [];
    return [
      {
        id: typeof diary.id === "string" ? diary.id : `${diary.date}:${diary.revision}`,
        date: diary.date,
        status: diary.status === "final" ? "final" : "draft",
        revision: diary.revision,
        createdAt: typeof diary.createdAt === "string" ? diary.createdAt : "",
        cipher: {
          version: 1,
          kdf: "pbkdf2-sha256",
          iterations: cipher.iterations,
          salt: cipher.salt,
          iv: cipher.iv,
          ciphertext: cipher.ciphertext,
        },
      },
    ];
  });
}

export async function loadPublicJournal() {
  const saved = normalizeJournal(await readKey(publicKey).catch(() => null));
  if (saved) return publicJournal(saved);
  const legacy = normalizeJournal(await readKey(legacyKey).catch(() => null));
  if (!legacy) return emptyJournal();
  await deleteKey(legacyKey).catch(() => undefined);
  const stripped = publicJournal(legacy);
  await writeKey(publicKey, stripped).catch(() => undefined);
  await deleteKey(legacyKey).catch(() => undefined);
  return stripped;
}

export async function savePublicJournal(journal: JournalFile) {
  await writeKey(publicKey, publicJournal(journal));
}

export async function loadDiaryBackup() {
  return asDiaries(await readKey(diaryKey).catch(() => null));
}

export async function saveDiaryBackup(diaries: StoredDiary[]) {
  await writeKey(diaryKey, asDiaries(diaries));
}

export async function clearDiaryBackup() {
  await deleteKey(diaryKey).catch(() => undefined);
  const legacy = normalizeJournal(await readKey(legacyKey).catch(() => null));
  if (legacy?.diaries.length) await deleteKey(legacyKey).catch(() => undefined);
}

export function downloadJournal(journal: unknown) {
  const blob = new Blob([JSON.stringify(journal, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "journal.json";
  link.click();
  URL.revokeObjectURL(url);
}
