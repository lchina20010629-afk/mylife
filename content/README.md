# 内容档案

机器人把下面这些文件提交进仓库。网站只读部署里的这些文件，不会自己写。提交后 Vercel 会正常重新部署，提交说明里不要加 `[skip ci]`。

日期一律是 `YYYY-MM-DD`，按北京时间归天。文件名里的日期就是这一天。

这个仓库保持公开。日记的标题和正文不是明文：提交前用登录口令做 AES-256-GCM 加密。GitHub 上看得到的是盐、初始向量和密文。口令不进仓库，也不进任何环境变量示例。

## 学习 `content/study/YYYY-MM-DD.json`

一天一份。同一天要改，就覆盖这个文件再提交。页面按四个模块分开：`/study/YYYY-MM-DD/business`、`english`、`thai`、`cultivation`。`/study/YYYY-MM-DD` 会打开这一天排在最前面、而且档案里有的那一课。

商业和修身只写 Markdown 正文。英语和泰语必须带下面的读音字段，页面才把音标和声调画出来。只有正文、没有这些字段的旧文件仍能打开，英语和泰语会退回 Markdown，不要再按旧写法交新的一天。

```json
{
  "date": "2026-11-29",
  "totalMinutes": 30,
  "updatedAt": "2026-11-29T02:00:00.000Z",
  "sections": [
    {
      "kind": "business",
      "title": "标题",
      "minutes": 8,
      "body": "Markdown 正文"
    },
    {
      "kind": "english",
      "title": "标题",
      "minutes": 8,
      "body": "小练习的纯文本备份",
      "aside": "音标是剑桥词典的英国音。ˈ 标在重读音节前面。",
      "phrases": [
        {
          "text": "I'm tied up right now.",
          "ipa": "/aɪm ˈtaɪd ʌp ˌraɪt ˈnaʊ/",
          "meaning": "我现在走不开。",
          "note": "重音在 tied。"
        }
      ],
      "example": {
        "text": "Sorry, I'm tied up in a meeting.",
        "ipa": "/ˈsɒr.i aɪm ˈtaɪd ʌp ɪn ə ˈmiː.tɪŋ/",
        "meaning": "不好意思，我正在开会，走不开。"
      },
      "practice": "用下面这句说一件最近的事，大声读三遍。",
      "drill": {
        "text": "a lot on my plate",
        "ipa": "/ə ˈlɒt ɒn maɪ ˈpleɪt/",
        "meaning": "手上事情很多。"
      }
    },
    {
      "kind": "thai",
      "title": "标题",
      "minutes": 8,
      "body": "小练习的纯文本备份",
      "aside": "礼貌词只表示说话的人。男生用 ครับ，女生用 ค่ะ。",
      "items": [
        {
          "script": "สวัสดี",
          "meaning": "你好，也可以用来再见。",
          "syllables": [
            { "roman": "sà", "tone": "low" },
            { "roman": "wàt", "tone": "low" },
            { "roman": "dii", "tone": "mid" }
          ]
        },
        {
          "script": "ครับ",
          "meaning": "礼貌词，加在句末。",
          "speaker": "male",
          "syllables": [{ "roman": "khráp", "tone": "high" }]
        }
      ],
      "practice": "对着镜子说五遍，记得加上自己的礼貌词。"
    },
    {
      "kind": "cultivation",
      "title": "标题",
      "minutes": 6,
      "body": "Markdown 正文"
    }
  ]
}
```

- `date` 必须和文件名相同。
- `sections` 正好四段，`business`、`english`、`thai`、`cultivation` 各一次。顺序不限，页面会按这个顺序排。
- `minutes` 是 1 到 30 的整数。四段相加不能超过 30。写了 `totalMinutes` 就必须等于这个和；不写就由页面按四段相加。
- `title` 和 `body` 不能空。`updatedAt` 用 ISO-8601。
- 段落里不能多写上面没列出的字段。
- `body` 仍然必填。英语和泰语有读音字段时，页面不把 `body` 当课文渲染，只把它留作纯文本备份，写成和 `practice` 一样的一句话即可。
- 英语一旦写了 `phrases`、`example`、`drill`、`practice`、`aside` 里的任何一个，`phrases` 和 `example` 就都必填。`phrases` 是 1 到 8 条。每条以及 `example`、`drill` 都要有 `text`、`ipa`、`meaning`。`note` 可省略。
- 泰语一旦写了 `items`、`practice`、`aside` 里的任何一个，`items` 就必填，1 到 16 条。每条要有泰文 `script`、`meaning`，以及至少 1 个、最多 8 个 `syllables`。`speaker` 只能是 `male`（男生说）或 `female`（女生说），可省略。`note` 可省略。
- 要朗读的 `text` 和 `script` 里不能写 `]`。
- 旧文件如果只有 `kind`、`title`、`minutes`、`body`，解析不会失败。正文里的旧朗读链接也还能点：`[I'm tied up right now.](#say-en)`、`[สวัสดีครับ](#say-th)`。`#say-en` 请求英语（英国）语音，和剑桥英国音一致。手机上没有 English (UK) 时，会先用别的英语读出来，并提示去系统设置下载。新的一天不要靠这种链接代替音标。

英语音标用剑桥词典的英国音，整条放在一对 `/` 里。词和词之间用空格。重音 `ˈ` 放在重读音节前面，次重音用 `ˌ`。一条短语里只要有空格，就必须有 `ˈ`。清辅音用 `ɡ`，不要用字母 g。弱读按词典：`a` 是 `/ə/`，`an` 是 `/ən/`，不重读的 `can` 是 `/kən/`。不要自己造符号。

泰语罗马音全站只用这一套，和声调名对得上。一个 `syllables` 元素是一个音节，不要在 `roman` 里写空格或连字符。长元音写两遍（`ii`、`ɔɔ`），短元音写一遍。送气用 `kh`、`ph`、`th`，不送气用 `k`、`p`、`t`。元音用 `a i u e o ɔ ə ɛ ʉ æ ɨ`。声调符号写在该音节第一个元音上：

| `tone` | 符号 | 例子 |
| --- | --- | --- |
| `mid` | 不加 | `dii`、`khun` |
| `low` | `̀`，如 à | `sà`、`wàt`、`khɔ̀ɔp` |
| `falling` | `̂`，如 â | `khâ` |
| `high` | `́`，如 á | `khráp` |
| `rising` | `̌`，如 ǎ | `mǎa` |

中声不要加符号。另外四种必须正好有一个对应的符号，而且 `tone` 要和符号一致。声调对照词典或教材里的实际读音，不要按英文拼写猜。`สวัสดี` 是低、低、中：`sà-wàt-dii`。`ขอบคุณ` 是低、中：`khɔ̀ɔp-khun`。`ครับ` 是高声 `khráp`，只有男生说。`ค่ะ` 是降声 `khâ`，只有女生说。这是说话人自己的性别，不是在对男的或对女的说。疑问用的 `คะ`（高声 `khá`）是另一个词。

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

## 日记照片 `content/diary/assets/YYYY-MM-DD/<name>.json`

照片也只提交密文，不要把 jpg、png、webp 明文放进仓库。`<name>` 匹配 `^[a-z0-9][a-z0-9-]{0,63}$`。明文是图片原始字节。密钥和日记一样：口令的 PBKDF2-SHA256，至少 210000 次，再 AES-256-GCM。每一张用新的 16 字节盐和 12 字节 IV。

```json
{
  "version": 1,
  "kdf": "pbkdf2-sha256",
  "iterations": 210000,
  "salt": "<16 字节盐的标准 Base64>",
  "iv": "<12 字节 IV 的标准 Base64>",
  "mime": "image/jpeg",
  "ciphertext": "<密文加标签的标准 Base64>"
}
```

`mime` 只能是 `image/jpeg`、`image/png` 或 `image/webp`。日记正文解开之后用这一种引用：

```markdown
![厨房](diary-asset:2026-12-03/kitchen)
```

日期和名字要和文件路径一致。浏览器有口令时才向 `GET /api/diary-assets/YYYY-MM-DD/<name>` 取这份 JSON，再在本地解密。接口只返回密文。

```bash
MYLIFE_DIARY_PASSWORD='口令' node scripts/encrypt-diary.mjs \
  --asset ./photo.jpg \
  --mime image/jpeg \
  --out content/diary/assets/2026-12-03/kitchen.json

MYLIFE_DIARY_PASSWORD='口令' node scripts/encrypt-diary.mjs \
  --decrypt-asset content/diary/assets/2026-12-03/kitchen.json \
  --out /tmp/kitchen.jpg
```

`--out` 必填。加密时脚本会先读回核对。核对用的明文写到仓库外面。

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
