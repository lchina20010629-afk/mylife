import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const iterations = 210_000;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function fail(message) {
  console.error(message);
  process.exit(1);
}

function bytesToBase64(bytes) {
  return Buffer.from(bytes).toString("base64");
}

function base64ToBytes(value) {
  return new Uint8Array(Buffer.from(value, "base64"));
}

function quoted(value) {
  return JSON.stringify(value);
}

function parseArgs(argv) {
  const args = {};
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token.startsWith("--")) fail(`无法识别 ${token}`);
    const key = token.slice(2);
    if (key === "decrypt") {
      args.decrypt = argv[index + 1];
      if (!args.decrypt) fail("请在 --decrypt 后面写上日记文件路径");
      index += 1;
      continue;
    }
    const value = argv[index + 1];
    if (value === undefined || value.startsWith("--")) fail(`请为 --${key} 提供值`);
    args[key] = value;
    index += 1;
  }
  return args;
}

async function readPassword() {
  const fromEnv = process.env.MYLIFE_DIARY_PASSWORD;
  if (typeof fromEnv === "string" && fromEnv.length > 0) return fromEnv;
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  const text = Buffer.concat(chunks).toString("utf8").replace(/\r?\n$/, "");
  const password = text.split(/\r?\n/, 1)[0] ?? "";
  if (!password) fail("请设置 MYLIFE_DIARY_PASSWORD，或从标准输入传入口令。不要把口令写进仓库。");
  return password;
}

async function deriveKey(password, salt, rounds, usages) {
  const material = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: rounds, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    usages,
  );
}

async function decryptBytes(password, salt, iv, data, rounds) {
  const key = await deriveKey(password, salt, rounds, ["decrypt"]);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
  const parsed = JSON.parse(decoder.decode(plain));
  if (!parsed || typeof parsed !== "object" || typeof parsed.title !== "string" || typeof parsed.body !== "string") {
    throw new Error("日记内容无法读取");
  }
  return parsed;
}

function splitFrontmatter(source) {
  const text = source.replace(/^\uFEFF/, "");
  if (!text.startsWith("---\n")) throw new Error("日记档案缺少 front matter");
  const end = text.indexOf("\n---", 3);
  if (end < 0) throw new Error("日记档案的 front matter 没有结束");
  const raw = text.slice(4, end);
  const body = text.slice(end + 4).replace(/^(?:\r?\n)+/, "");
  const meta = {};
  for (const line of raw.split(/\r?\n/)) {
    const match = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!match) continue;
    const value = match[2].trim();
    if (value.startsWith('"') && value.endsWith('"')) meta[match[1]] = JSON.parse(value);
    else meta[match[1]] = value;
  }
  return { meta, body };
}

async function decryptFile(filePath, password) {
  const source = await readFile(filePath, "utf8");
  const { meta, body } = splitFrontmatter(source);
  if (meta.title || meta.body) throw new Error("日记档案含有明文");
  const rounds = Number(meta.iterations);
  if (!Number.isInteger(rounds) || rounds < iterations) throw new Error("日记档案的迭代次数不符合要求");
  const salt = base64ToBytes(meta.salt);
  const iv = base64ToBytes(meta.iv);
  const data = base64ToBytes(body.replace(/\s+/g, ""));
  return decryptBytes(password, salt, iv, data, rounds);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const password = await readPassword();
  if (args.decrypt) {
    const opened = await decryptFile(args.decrypt, password);
    process.stdout.write(`${opened.title}\n${opened.body}\n`);
    return;
  }
  const date = args.date ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail("date 需要是 YYYY-MM-DD");
  const title = args.title ?? "";
  if (!title) fail("请提供 --title");
  const status = args.status ?? "";
  if (status !== "draft" && status !== "final") fail("status 只能是 draft 或 final");
  const revision = Number(args.revision);
  if (!Number.isInteger(revision) || revision <= 0) fail("revision 需要是从 1 开始的整数");
  let body = args.body;
  if (args["body-file"]) body = await readFile(args["body-file"], "utf8");
  if (typeof body !== "string") fail("请提供 --body 或 --body-file");
  const updatedAt = args.updatedAt ?? new Date().toISOString();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt, iterations, ["encrypt"]);
  const payload = encoder.encode(JSON.stringify({ title, body }));
  const encrypted = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, payload));
  const opened = await decryptBytes(password, salt, iv, encrypted, iterations);
  if (opened.title !== title || opened.body !== body) fail("加密后无法用同一口令读回，已停止写入");
  const target = args.out ?? path.join("content", "diary", `${date}.md`);
  const file = [
    "---",
    "version: 1",
    `status: ${status}`,
    `revision: ${revision}`,
    `updatedAt: ${quoted(updatedAt)}`,
    "kdf: pbkdf2-sha256",
    `iterations: ${iterations}`,
    `salt: ${quoted(bytesToBase64(salt))}`,
    `iv: ${quoted(bytesToBase64(iv))}`,
    "---",
    "",
    bytesToBase64(encrypted),
    "",
  ].join("\n");
  const front = file.slice(0, file.indexOf("\n---", 4));
  if (/^title:/m.test(front) || front.includes(title) || (body.length >= 8 && file.includes(body))) {
    fail("写成的文件里出现了明文，已停止写入");
  }
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, file);
  const check = await decryptFile(target, password);
  if (check.title !== title || check.body !== body) {
    fail("写入后的文件无法读回");
  }
  console.log(target);
}

main().catch((error) => fail(error instanceof Error ? error.message : String(error)));
