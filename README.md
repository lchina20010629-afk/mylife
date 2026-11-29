# 生活

手机上的阅读页。机器人负责聊天、定时和润色，再把内容推进这个仓库。页面按北京时间的一天来存档和展示。

新闻、学习和首页是公开的。只有日记需要口令。

## 环境变量

在 Vercel 项目的 Settings → Environment Variables 里，为 Production（以及你要用的 Preview）加上这三项。本地开发把同样的值写进 `.env.local`。

| 变量 | 必填 | 作用 |
| --- | --- | --- |
| `GITHUB_TOKEN` | 在 Vercel 上必填 | 细粒度令牌，只给本仓库 Contents 的读和写 |
| `GITHUB_REPO` | 在 Vercel 上必填 | `lchina20010629-afk/mylife` |
| `GITHUB_BRANCH` | 在 Vercel 上必填 | `main` |
| `AUTH_SECRET` | 可空 | 填写后用它签发日记登录 cookie；不填则用项目里自带的密钥 |

没有这三项 GitHub 变量时，Vercel 上的读写会直接失败，不会再把内容写进临时磁盘。本机没有令牌时，开发服务器改读写仓库里的 `content/` 目录，方便你自己看文件。

### 怎么签发 GitHub 令牌

1. 打开 GitHub → Settings → Developer settings → Fine-grained personal access tokens → Generate new token。
2. Resource owner 选你自己的账号。
3. Repository access 选 **Only select repositories**，只勾 `lchina20010629-afk/mylife`。
4. Permissions → Repository permissions → **Contents** 设为 **Read and write**。别的权限不用开。
5. 生成后只把值贴进 Vercel 的 `GITHUB_TOKEN`。不要写进仓库，不要发到聊天里。

令牌只放在服务器环境变量里。页面和浏览器拿不到它。

## 档案放在仓库里

机器人推送时，服务器用 Git Data API 把内容提交进这个仓库，并在提交说明里加上 `[skip ci]`。冲突时会重新读取分支再试，最多五次。

人可以直接在 GitHub 上打开这些文件：

- `content/messages/YYYY-MM-DD.json`：这一天的原始消息
- `content/diary/YYYY-MM-DD.md`：日记。文首记录 `title`、`status`、`revision`。同一天再推更高的修订号会覆盖这份文件，旧修订留在 Git 历史里
- `content/study/YYYY-MM-DD.json`：四段功课。同一天再推会覆盖
- `content/news/YYYY-MM-DD.md`：新闻简报。同一天再推会覆盖

页面每次打开都会先看分支指向哪一次提交。提交没变就用内存里的结果；变了就重新读文件。所以新推送不用等 Vercel 重新部署也能出现。

内容提交带 `[skip ci]`。`vercel.json` 的 Ignored Build Step 看到这行会跳过构建，避免每写一篇就部署一次。改代码的提交没有这行，仍会正常部署。站点在请求时读 GitHub，跳过的那些构建不会让页面停在旧内容上。

手机里还会留一份备份，和仓库里的内容合并。仓库是准的那一份。退出日记时，手机会清掉本地的日记备份。

### 日记和公开仓库

日记文件就在这个 Git 仓库里。**如果仓库是 Public，任何人都能在 GitHub 上直接读到 `content/diary/`，跟网页有没有口令无关。** 网页口令只挡住网站上的日记页面和接口。

建议把 `lchina20010629-afk/mylife` 设成 **Private**。Vercel 可以部署私有仓库。令牌仍然只需要这个仓库的 Contents 读写。

## 谁要登录

- 公开：首页、新闻列表和正文、学习列表和正文、原始消息。首页不显示日记。
- 要口令：日记列表、日记正文、导出，以及接口里的日记字段。
- `GET /api/days/YYYY-MM-DD` 未登录时 `diary` 固定是 `null`，正文不会出现。登录后才带日记。
- `GET /api/feed` 只有消息、学习和简报。
- `GET /api/journal`、`GET /api/private/diaries`、`GET /api/private/export` 要登录。

## 机器人接口

日期使用 `YYYY-MM-DD`，按北京时间归天。推送接口不校验令牌，和现在的消息、日记、学习一样。

### 推送原始消息

`POST /api/ingest/messages`

可以推一条，也可以一次推一个数组（最多 100 条）。相同 `externalId` 再推一次不会存第二份。

```bash
curl -X POST "$ORIGIN/api/ingest/messages" \
  -H "Content-Type: application/json" \
  -d '{"externalId":"msg-1","sentAt":"2026-11-24T13:05:00+08:00","text":"下午把泰语的声调又听了一遍。"}'
```

### 推送日记

`POST /api/ingest/diaries`

`status` 为 `draft` 时，页面标成「待确认」；确认发出后推 `final`，标成「已入册」。同一天的新版本必须使用更大的 `revision`。相同修订号、相同内容再推一次会当作已经收下。

```bash
curl -X POST "$ORIGIN/api/ingest/diaries" \
  -H "Content-Type: application/json" \
  -d '{"date":"2026-11-24","title":"声调","body":"下午又把五个声调听了一遍。","status":"draft","revision":1}'
```

### 推送学习资料

`POST /api/ingest/studies`

四段都要有，且各出现一次：`business`、`english`、`thai`、`cultivation`。分钟数合计不能超过 30，否则整包会被拒绝。同一天再推一次会覆盖这一课。

英语和泰语要能点开听读音。在段落正文里，把想朗读的词、短语或整句写成普通 Markdown 链接，链接地址只用这两个哈希：

- 泰语（`th-TH`）：`[สวัสดี](#say-th)`
- 英语（`en-US`）：`[I'm tied up right now.](#say-en)`

页面会在这句话旁边放一个喇叭，点一下就读。英语段和泰语段另外有「朗读整段」，按出现顺序读出本段里所有这样的链接。写成纯文本也能直接读懂要学的句子。不要用 `speak:` 这类自定义协议，页面会把它滤掉。短语里面不要写 `]`。手机如果没有该语言的语音，会提示去系统设置里下载，不会静默失败。

```bash
curl -X POST "$ORIGIN/api/ingest/studies" \
  -H "Content-Type: application/json" \
  -d '{
    "date":"2026-11-24",
    "sections":[
      {"kind":"business","title":"一个概念","minutes":8,"body":"今天只看一个定价问题。"},
      {"kind":"english","title":"一段话","minutes":8,"body":"先听打招呼：[Nice to meet you.](#say-en) 再说走不开：[I am tied up right now.](#say-en)"},
      {"kind":"thai","title":"五个声调","minutes":8,"body":"先听你好：[สวัสดี](#say-th) 读作 sa-wat-dee。再听谢谢：[ขอบคุณ](#say-th)。"},
      {"kind":"cultivation","title":"一句","minutes":6,"body":"把一件小事做完，再打开下一件。"}
    ]
  }'
```

### 推送新闻简报

`POST /api/ingest/news`

同一天再推一次会覆盖这一天的简报。`sections` 可以不传；不传时，`body` 就是整篇 Markdown，里面用标题写出三段即可。要让页面分成三栏，就带上 `sections`，且 `world`、`web3`、`malaysia` 各出现一次。`title` 可省略，不写就用「国际新闻」「Web3 / 区块链」「马来西亚本地新闻」。有 `sections` 时，`body` 可以是一句导语，也可以是空字符串。

```bash
curl -X POST "$ORIGIN/api/ingest/news" \
  -H "Content-Type: application/json" \
  -d '{
    "date":"2026-11-24",
    "title":"今日简报",
    "body":"今天先看三件事。",
    "sections":[
      {"kind":"world","body":"一则国际新闻。[原文](https://example.com/world)"},
      {"kind":"web3","body":"一则链上的事。[原文](https://example.com/web3)"},
      {"kind":"malaysia","body":"一则本地新闻。[原文](https://example.com/my)"}
    ]
  }'
```

链接会在新标签页打开。

### 回读某一天

`GET /api/days/2026-11-24`

未登录时返回这一天的消息、学习资料和简报，`diary` 为 `null`。登录后才带上最新一篇日记。

## 外观

页眉的圆点可以换四种外观，选择记在这台手机上：

- 跟随系统：系统是浅色时用浅色经典，系统是深色时用夜色
- 浅色经典
- 夜色
- 暖纸
- 潮青

默认是跟随系统。

## 安装到手机

可以「添加到主屏幕」。新版本发布后，服务工作线程会立刻接管，清掉过期缓存，页面和公开接口都先走网络。已经打开的页面会自己刷新到新版本，不用你点更新。日记页面和日记接口不进缓存。
