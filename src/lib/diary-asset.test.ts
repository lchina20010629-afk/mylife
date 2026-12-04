import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { promisify } from "node:util";
import { GET } from "@/app/api/diary-assets/[date]/[name]/route";
import { diaryAssetFile, loadDiaryAsset } from "@/lib/diary-asset";
import { parseDiaryAssetSrc } from "@/lib/diary-asset-ref";
import { decryptDiaryAsset, type DiaryAssetCipher } from "@/lib/diary-crypto";

const exec = promisify(execFile);
const repoRoot = path.resolve(new URL("../..", import.meta.url).pathname);
const throwawayPassword = "throwaway-diary-asset-test";
const tinyPng = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

test("diary asset route rejects path traversal and bad names", async () => {
  assert.equal(diaryAssetFile("2026-12-03", "../x"), null);
  assert.equal(diaryAssetFile("2026-12-03", ".."), null);
  assert.equal(diaryAssetFile("2026-12-03", "Not-A-Name"), null);
  assert.equal(diaryAssetFile("../2026-12-03", "photo"), null);
  assert.equal(parseDiaryAssetSrc("diary-asset:2026-12-03/../x"), null);
  const response = await GET(new Request("http://localhost/api/diary-assets/2026-12-03/..%2Fx"), {
    params: Promise.resolve({ date: "2026-12-03", name: "../x" }),
  });
  assert.equal(response.status, 404);
});

test("script format round-trips a tiny image through decryptDiaryAsset", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "diary-asset-"));
  const pngPath = path.join(directory, "tiny.png");
  const cipherPath = path.join(directory, "2026-12-04", "tiny.json");
  const restoredPath = path.join(directory, "restored.png");
  await writeFile(pngPath, tinyPng);
  const env = { ...process.env, MYLIFE_DIARY_PASSWORD: throwawayPassword };
  try {
    await exec(process.execPath, ["scripts/encrypt-diary.mjs", "--asset", pngPath, "--mime", "image/png", "--out", cipherPath], {
      cwd: repoRoot,
      env,
    });
    const stored = await readFile(cipherPath);
    assert.equal(stored.includes(tinyPng), false);
    const record = JSON.parse(stored.toString("utf8")) as DiaryAssetCipher;
    assert.equal(record.version, 1);
    assert.equal(record.kdf, "pbkdf2-sha256");
    assert.equal(record.iterations, 210000);
    assert.equal(record.mime, "image/png");
    assert.equal(Buffer.from(record.salt, "base64").length, 16);
    assert.equal(Buffer.from(record.iv, "base64").length, 12);
    const loaded = await loadDiaryAsset("2026-12-04", "tiny", directory);
    assert.deepEqual(loaded, record);
    const blob = await decryptDiaryAsset(record, throwawayPassword);
    assert.equal(blob.type, "image/png");
    assert.deepEqual(Buffer.from(await blob.arrayBuffer()), tinyPng);
    await exec(
      process.execPath,
      ["scripts/encrypt-diary.mjs", "--decrypt-asset", cipherPath, "--out", restoredPath],
      { cwd: repoRoot, env },
    );
    assert.deepEqual(await readFile(restoredPath), tinyPng);
    await assert.rejects(
      () => decryptDiaryAsset({ ...record, iterations: 1000 }, throwawayPassword),
      /加密强度不够/,
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
