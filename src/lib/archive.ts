import "server-only";

import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { connection } from "next/server";
import {
  dateFromContentPath,
  diaryPath,
  messagesPath,
  newsPath,
  parseDiaryFile,
  parseMessagesFile,
  parseNewsFile,
  parseStudyFile,
  studyPath,
} from "@/lib/archive-format";
import { emptyJournal, type JournalFile } from "@/lib/journal";

export class GitConflict extends Error {
  constructor() {
    super("git ref moved");
    this.name = "GitConflict";
  }
}

type ArchiveFile = { path: string; content: string };

type GitConfig = { token: string; repo: string; branch: string };

const contentRoot = path.join(process.cwd(), "content");

let memory: { key: string; journal: JournalFile } | null = null;
const inflight = new Map<string, Promise<JournalFile>>();

function githubConfig(): GitConfig | null {
  const token = process.env.GITHUB_TOKEN?.trim() ?? "";
  const repo = process.env.GITHUB_REPO?.trim() ?? "";
  const branch = process.env.GITHUB_BRANCH?.trim() ?? "";
  if (!token || !repo || !branch) return null;
  if (!/^[^/\s]+\/[^/\s]+$/.test(repo)) throw new Error("GITHUB_REPO 应为 owner/name");
  return { token, repo, branch };
}

function assertConfiguredOnVercel() {
  if (process.env.VERCEL && !githubConfig()) {
    throw new Error("缺少 GITHUB_TOKEN、GITHUB_REPO 或 GITHUB_BRANCH");
  }
}

function githubEnabled() {
  if (process.env.NEXT_PHASE === "phase-production-build") return false;
  assertConfiguredOnVercel();
  return githubConfig() !== null;
}

export async function readJournal() {
  await connection();
  if (!githubEnabled()) return remember("fs", await readFilesystem());
  const sha = await githubRefSha();
  if (memory?.key === sha) return structuredClone(memory.journal);
  const existing = inflight.get(sha);
  if (existing) return structuredClone(await existing);
  const pending = readGitHub(sha)
    .then((journal) => remember(sha, journal))
    .finally(() => inflight.delete(sha));
  inflight.set(sha, pending);
  return structuredClone(await pending);
}

function remember(key: string, journal: JournalFile) {
  memory = { key, journal };
  return structuredClone(journal);
}

export async function withArchiveRetry<T>(work: () => Promise<T>) {
  let last: unknown;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await work();
    } catch (error) {
      if (!(error instanceof GitConflict)) throw error;
      memory = null;
      last = error;
    }
  }
  throw last instanceof Error ? last : new GitConflict();
}

export async function persistFiles(files: ArchiveFile[], message: string) {
  if (!files.length) return;
  if (!githubEnabled()) {
    for (const file of files) await writeLocal(file);
    memory = null;
    return;
  }
  await commitGitHub(files, message);
  memory = null;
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
    const full = path.join(directory, name);
    const text = await readFile(full, "utf8");
    try {
      await visit(full, text);
    } catch (error) {
      console.error(`档案无法读取 ${path.relative(process.cwd(), full)}`, error);
    }
  }
}

async function writeLocal(file: ArchiveFile) {
  const full = localPath(file.path);
  await mkdir(path.dirname(full), { recursive: true });
  const temporary = `${full}.${process.pid}.tmp`;
  await writeFile(temporary, file.content);
  await rename(temporary, full);
}

function localPath(filePath: string) {
  if (!filePath.startsWith("content/") || filePath.includes("..")) throw new Error("档案路径不正确");
  const full = path.resolve(process.cwd(), filePath);
  const root = path.resolve(contentRoot);
  if (full !== root && !full.startsWith(`${root}${path.sep}`)) throw new Error("档案路径不正确");
  return full;
}

async function github(pathname: string, init: RequestInit = {}, accept = "application/vnd.github+json") {
  const config = githubConfig();
  if (!config) throw new Error("缺少 GITHUB_TOKEN、GITHUB_REPO 或 GITHUB_BRANCH");
  const response = await fetch(`https://api.github.com${pathname}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${config.token}`,
      Accept: accept,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "mylife",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
  return response;
}

async function githubRefSha() {
  const config = githubConfig();
  if (!config) throw new Error("缺少 GITHUB_TOKEN、GITHUB_REPO 或 GITHUB_BRANCH");
  const response = await github(`/repos/${config.repo}/git/ref/heads/${config.branch}`);
  if (!response.ok) throw await githubError("无法读取仓库分支", response);
  const body = (await response.json()) as { object?: { sha?: string } };
  const sha = body.object?.sha;
  if (!sha) throw new Error("仓库分支没有提交");
  return sha;
}

async function readGitHub(commitSha: string): Promise<JournalFile> {
  const config = githubConfig();
  if (!config) throw new Error("缺少 GITHUB_TOKEN、GITHUB_REPO 或 GITHUB_BRANCH");
  const response = await github(`/repos/${config.repo}/git/trees/${commitSha}?recursive=1`);
  if (!response.ok) throw await githubError("无法读取仓库目录", response);
  const body = (await response.json()) as {
    truncated?: boolean;
    tree?: { path?: string; type?: string; sha?: string }[];
  };
  if (body.truncated) throw new Error("仓库目录过大，没有完整读到");
  const files = (body.tree ?? []).filter((item) => item.type === "blob" && item.path && item.sha && isArchivePath(item.path));
  const loaded = await mapPool(files, 6, async (item) => {
    const text = await readBlob(item.sha!);
    return { path: item.path!, text };
  });
  const journal = emptyJournal();
  for (const file of loaded) {
    const date = dateFromContentPath(file.path);
    if (!date) continue;
    try {
      if (file.path.startsWith("content/messages/")) journal.messages.push(...parseMessagesFile(file.text, date));
      else if (file.path.startsWith("content/diary/")) journal.diaries.push(parseDiaryFile(file.text, date));
      else if (file.path.startsWith("content/study/")) journal.studies.push(parseStudyFile(file.text, date));
      else if (file.path.startsWith("content/news/")) journal.news.push(parseNewsFile(file.text, date));
    } catch (error) {
      console.error(`档案无法读取 ${file.path}`, error);
    }
  }
  journal.messages.sort((a, b) => Date.parse(a.sentAt) - Date.parse(b.sentAt));
  journal.diaries.sort((a, b) => b.date.localeCompare(a.date) || b.revision - a.revision);
  journal.studies.sort((a, b) => b.date.localeCompare(a.date));
  journal.news.sort((a, b) => b.date.localeCompare(a.date));
  return journal;
}

function isArchivePath(filePath: string) {
  return (
    filePath.startsWith("content/messages/") ||
    filePath.startsWith("content/diary/") ||
    filePath.startsWith("content/study/") ||
    filePath.startsWith("content/news/")
  );
}

async function readBlob(sha: string) {
  const config = githubConfig();
  if (!config) throw new Error("缺少 GITHUB_TOKEN、GITHUB_REPO 或 GITHUB_BRANCH");
  const response = await github(`/repos/${config.repo}/git/blobs/${sha}`, {}, "application/vnd.github.raw");
  if (!response.ok) throw await githubError("无法读取档案", response);
  return response.text();
}

async function commitGitHub(files: ArchiveFile[], message: string) {
  const config = githubConfig();
  if (!config) throw new Error("缺少 GITHUB_TOKEN、GITHUB_REPO 或 GITHUB_BRANCH");
  const parent = await githubRefSha();
  const parentResponse = await github(`/repos/${config.repo}/git/commits/${parent}`);
  if (!parentResponse.ok) throw await githubError("无法读取当前提交", parentResponse);
  const parentBody = (await parentResponse.json()) as { tree?: { sha?: string } };
  const baseTree = parentBody.tree?.sha;
  if (!baseTree) throw new Error("当前提交没有文件树");
  const treeResponse = await github(`/repos/${config.repo}/git/trees`, {
    method: "POST",
    body: JSON.stringify({
      base_tree: baseTree,
      tree: files.map((file) => ({
        path: file.path,
        mode: "100644",
        type: "blob",
        content: file.content,
      })),
    }),
  });
  if (!treeResponse.ok) throw await githubError("无法写入档案", treeResponse);
  const treeBody = (await treeResponse.json()) as { sha?: string };
  if (!treeBody.sha) throw new Error("写入档案没有返回结果");
  const commitResponse = await github(`/repos/${config.repo}/git/commits`, {
    method: "POST",
    body: JSON.stringify({
      message: `${message}\n\n[skip ci]\n`,
      tree: treeBody.sha,
      parents: [parent],
    }),
  });
  if (!commitResponse.ok) throw await githubError("无法创建提交", commitResponse);
  const commitBody = (await commitResponse.json()) as { sha?: string };
  if (!commitBody.sha) throw new Error("提交没有返回结果");
  const refResponse = await github(`/repos/${config.repo}/git/refs/heads/${config.branch}`, {
    method: "PATCH",
    body: JSON.stringify({ sha: commitBody.sha, force: false }),
  });
  if (refResponse.status === 422 || refResponse.status === 409) throw new GitConflict();
  if (!refResponse.ok) throw await githubError("无法更新分支", refResponse);
}

async function githubError(label: string, response: Response) {
  const detail = await response.text().catch(() => "");
  return new Error(`${label}（${response.status}）${detail ? ` ${detail.slice(0, 180)}` : ""}`);
}

async function mapPool<T, R>(items: T[], limit: number, run: (item: T) => Promise<R>) {
  const results = new Array<R>(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await run(items[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return results;
}

export { diaryPath, messagesPath, newsPath, studyPath };
