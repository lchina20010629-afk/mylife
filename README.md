# 生活

手机上的阅读页。机器人负责聊天、定时和润色，再把内容推到这里。页面按北京时间的一天来存档和展示。

## 环境变量

复制 `.env.example` 为 `.env.local`：

- `BOT_TOKEN`：机器人调用接口时放在 `Authorization: Bearer` 后面。
- `APP_PASSWORD`：打开阅读页的口令。
- `AUTH_SECRET`：签发登录 cookie 的密钥，用一段足够长的随机字符串。

日记不进数据库。机器人推过来的内容写在项目里的 `data/journal.json`。手机每次打开，还会把这份内容和手机上已经留下的内容合并，存在浏览器本地。服务器上的文件如果没了，手机里已经收下的日记还在。页眉的「导出」会把手机里的全文下载成 JSON，可以另外备份。

## 机器人接口

所有请求都要带 `Authorization: Bearer <BOT_TOKEN>`。日期使用 `YYYY-MM-DD`，按北京时间归天。

### 推送原始消息

`POST /api/ingest/messages`

可以推一条，也可以一次推一个数组（最多 100 条）。相同 `externalId` 再推一次不会存第二份。

```bash
curl -X POST "$ORIGIN/api/ingest/messages" \
  -H "Authorization: Bearer $BOT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"externalId":"msg-1","sentAt":"2026-11-24T13:05:00+08:00","text":"下午把泰语的声调又听了一遍。"}'
```

### 推送日记

`POST /api/ingest/diaries`

`status` 为 `draft` 时，页面标成「待确认」；确认发出后推 `final`，标成「已入册」。同一天的新版本必须使用更大的 `revision`。相同修订号、相同内容再推一次会当作已经收下。

```bash
curl -X POST "$ORIGIN/api/ingest/diaries" \
  -H "Authorization: Bearer $BOT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"date":"2026-11-24","title":"声调","body":"下午又把五个声调听了一遍。","status":"draft","revision":1}'
```

### 推送学习资料

`POST /api/ingest/studies`

四段都要有，且各出现一次：`business`、`english`、`thai`、`cultivation`。分钟数合计不能超过 30，否则整包会被拒绝。同一天再推一次会覆盖这一课。

```bash
curl -X POST "$ORIGIN/api/ingest/studies" \
  -H "Authorization: Bearer $BOT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "date":"2026-11-24",
    "sections":[
      {"kind":"business","title":"一个概念","minutes":8,"body":"今天只看一个定价问题。"},
      {"kind":"english","title":"一段话","minutes":8,"body":"Read one short paragraph and notice the verbs."},
      {"kind":"thai","title":"五个声调","minutes":8,"body":"สวัสดี 读作 sa-wat-dee，先只记你好。"},
      {"kind":"cultivation","title":"一句","minutes":6,"body":"把一件小事做完，再打开下一件。"}
    ]
  }'
```

### 回读某一天

`GET /api/days/2026-11-24`

返回这一天的消息、最新一篇日记，以及学习资料。

## 长久保存

Vercel 的临时磁盘不会替你保管日记。要存很久，在自己的电脑上运行 `npm start`，让机器人把内容推到这台电脑。`data/journal.json` 就是档案，请把它复制备份。手机打开这个地址后，会再留一份在手机里。

