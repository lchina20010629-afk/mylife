# 内容档案

机器人把下面这些文件提交进仓库。网站只读部署里的这些文件，不会自己写。提交后 Vercel 会正常重新部署，提交说明里不要加 `[skip ci]`。

日期一律是 `YYYY-MM-DD`，按北京时间归天。文件名里的日期就是这一天。

这个仓库保持公开。日记的标题和正文不是明文：提交前用登录口令做 AES-256-GCM 加密。GitHub 上看得到的是盐、初始向量和密文。口令不进仓库，也不进任何环境变量示例。

## 学习 `content/study/YYYY-MM-DD.json`

一天一份。同一天要改，就覆盖这个文件再提交。

```json
{
  "date": "2026-11-29",
  "totalMinutes": 30,
  "updatedAt": "2026-11-29T02:00:00.000Z",
  "sections": [
    { "kind": "business", "title": "标题", "minutes": 8, "body": "正文" },
    { "kind": "english", "title": "标题", "minutes": 8, "body": "先听：[I'm tied up right now.](#say-en)" },
    { "kind": "thai", "title": "标题", "minutes": 8, "body": "先听：[สวัสดีครับ](#say-th)" },
    { "kind": "cultivation", "title": "标题", "minutes": 6, "body": "正文" }
  ]
}
```

- `date` 必须和文件名相同。
- `sections` 正好四段，`business`、`english`、`thai`、`cultivation` 各一次。顺序不限，页面会按这个顺序排。
- `minutes` 是正整数。四段相加不能超过 30，`totalMinutes` 写成这个和。
- `title` 和 `body` 不能空。`updatedAt` 用 ISO-8601。
- 英语和泰语里要点读的句子写成普通链接，短语里不要写 `]`：
  - 英语 `en-US`：`[I'm tied up right now.](#say-en)`
  - 泰语 `th-TH`：`[สวัสดีครับ](#say-th)`

## 日记 `content/diary/YYYY-MM-DD.md`

一天一份，只留最新修订。文件里没有标题，也没有正文。日期是文件名。front matter 只放列表页要用来排序的字段和这一份自己的加密参数。`---` 后面单独一行是标准 Base64，内容是 AES-256-GCM 的密文，末尾带着 16 字节认证标签。

解开之后是 UTF-8 JSON：`{"title":"标题","body":"Markdown 正文"}`。

```markdown
---
version: 1
status: final
revision: 1
updatedAt: "2026-11-29T02:00:00.000Z"
kdf: pbkdf2-sha256
iterations: 210000
salt: "<16 字节盐的标准 Base64>"
iv: "<12 字节 IV 的标准 Base64>"
---

<密文加标签的标准 Base64>
```

- `version` 固定是 `1`。`kdf` 固定是 `pbkdf2-sha256`。
- 密钥是口令的 PBKDF2-SHA256，32 字节，再用 AES-256-GCM。每一份文件用新的 16 字节盐和 12 字节 IV。
- `iterations` 至少是 `210000`。脚本按 210000 写。
- `status` 只能是 `draft`（页面显示「待确认」）或 `final`（「已入册」）。
- `revision` 是从 1 开始的正整数。新的一版必须比这份文件里的修订号更大，然后整份覆盖。更早的修订留在 Git 历史里，不要为同一天再建第二个文件。
- `updatedAt` 用 ISO-8601。
- `salt`、`iv`、`updatedAt` 用 JSON 字符串。不要写 `title`。正文不能是 Markdown 明文；不是 Base64 的文件会被跳过。
- 口令从环境变量 `MYLIFE_DIARY_PASSWORD` 读。没有这个变量时，从标准输入读一行。不要把口令写进文件，也不要写进 `.env.example`。

加密并写到 `content/diary/YYYY-MM-DD.md`。脚本会先用同一口令读回，对不上就失败、不把坏文件留成成功：

```bash
MYLIFE_DIARY_PASSWORD='口令' node scripts/encrypt-diary.mjs \
  --date 2026-11-29 \
  --title "标题" \
  --status final \
  --revision 1 \
  --body "正文"
```

正文很长时用 `--body-file ./body.md`，不要用 `--body`。指定路径用 `--out`。只检查一份已经写好的文件：

```bash
MYLIFE_DIARY_PASSWORD='口令' node scripts/encrypt-diary.mjs --decrypt content/diary/2026-11-29.md
```

标准输入传口令时，把上面的环境变量去掉，改成 `printf '%s\n' '口令' | node scripts/encrypt-diary.mjs ...`。网站只在浏览器里解密。服务器只核对登录用的口令哈希，不保存口令，也不解开日记。

## 简报 `content/news/YYYY-MM-DD.md`

一天一份。栏目写在同一份 Markdown 里，不要另存 JSON。

不分页时，front matter 后面整篇就是简报：

```markdown
---
title: "今日简报"
updatedAt: "2026-11-29T02:00:00.000Z"
---

## 国际新闻

一则国际新闻。[原文](https://example.com/world)
```

要分成三栏时，`world`、`web3`、`malaysia` 各写一次。导语可以空。

```markdown
---
title: "今日简报"
updatedAt: "2026-11-29T02:00:00.000Z"
---

今天先看三件事。

<!-- section:world -->

## 国际新闻

一则国际新闻。[原文](https://example.com/world)

<!-- section:web3 -->

## Web3 / 区块链

一则链上的事。[原文](https://example.com/web3)

<!-- section:malaysia -->

## 马来西亚本地新闻

一则本地新闻。[原文](https://example.com/my)
```

- `title` 用 JSON 字符串，不能空。
- 有 `<!-- section:... -->` 时，三段都要有，每段正文不能空。`##` 标题可省略，不写就用「国际新闻」「Web3 / 区块链」「马来西亚本地新闻」。
- 链接用普通 `https` 地址，页面会在新标签页打开。

## 消息 `content/messages/YYYY-MM-DD.json`

一天一份。`externalId` 在这一天里不要重复。

```json
{
  "date": "2026-11-29",
  "messages": [
    {
      "id": "msg-1",
      "externalId": "msg-1",
      "sentAt": "2026-11-29T05:05:00.000Z",
      "text": "下午把泰语的声调又听了一遍。",
      "createdAt": "2026-11-29T05:05:01.000Z"
    }
  ]
}
```

- `date` 必须和文件名相同。
- `externalId`、`sentAt`、`text` 必填。`sentAt` 是 ISO-8601。`id` 和 `createdAt` 可以不写，不写就用 `externalId` 和 `sentAt`。
- 也接受顶层就是数组的旧写法。新文件用上面的对象。
