# 内容档案

机器人把下面这些文件提交进仓库。网站只读部署里的这些文件，不会自己写。提交后 Vercel 会正常重新部署，提交说明里不要加 `[skip ci]`。

日期一律是 `YYYY-MM-DD`，按北京时间归天。文件名里的日期就是这一天。

这个仓库如果是公开的，`content/diary/` 在 GitHub 上任何人都能读。网页口令挡不住。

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

一天一份，只留最新修订。文首是 front matter，后面是 Markdown 正文。

```markdown
---
title: "声调"
status: final
revision: 1
updatedAt: "2026-11-29T02:00:00.000Z"
---

下午又把五个声调听了一遍。
```

- `title` 用 JSON 字符串，这样标题里的引号不会把文件弄坏。
- `status` 只能是 `draft`（页面显示「待确认」）或 `final`（「已入册」）。
- `revision` 是从 1 开始的正整数。新的一版必须比这份文件里的修订号更大，然后整份覆盖。更早的修订留在 Git 历史里，不要为同一天再建第二个文件。
- `updatedAt` 用 ISO-8601。
- 正文跟在 front matter 后面，可以是多段 Markdown。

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
