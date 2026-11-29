# 生活

手机上的阅读页。机器人把一天的内容写成文件，提交进这个仓库。页面按北京时间展示。

新闻、学习和首页是公开的。只有日记需要口令。

## 内容怎么进来

不要在 Vercel 上配置 GitHub 令牌。网站不调用 GitHub API，也不写文件。

机器人直接提交这些路径：

- `content/study/YYYY-MM-DD.json`
- `content/diary/YYYY-MM-DD.md`
- `content/news/YYYY-MM-DD.md`
- `content/messages/YYYY-MM-DD.json`

每次提交都会触发一次正常的 Vercel 部署。部署里的文件就是页面读到的那一版。提交说明不要加 `[skip ci]`。

字段、修订号和朗读链接的精确格式写在 [content/README.md](content/README.md)。下面是同一份约定的摘要。

### 学习

一天一份 JSON。`date` 与文件名相同。四段 `business`、`english`、`thai`、`cultivation` 各一次，分钟数是正整数，合计不超过 30。每一段单独打开：`/study/YYYY-MM-DD/business` 这样的地址。当天的目录页会进入排在最前面的那一课。

英语要有剑桥英国音音标，泰语要有逐音节、带声调符号的读音。字段、旧文件怎么兼容，写在 [content/README.md](content/README.md)。短语里不要写 `]`。英语段和泰语段可以点整段朗读，每一句也有自己的喇叭。不要用 `speak:` 协议。

### 日记

一天一份。标题和正文用登录口令做 AES-256-GCM，不在仓库里留明文。front matter 只有 `version`、`status`、`revision`、`updatedAt`、`kdf`、`iterations`、`salt`、`iv`，后面一行是密文。格式和这条命令写在 [content/README.md](content/README.md)：

```bash
MYLIFE_DIARY_PASSWORD='口令' node scripts/encrypt-diary.mjs \
  --date 2026-11-29 --title "标题" --status final --revision 1 --body "正文"
```

`status` 是 `draft` 或 `final`。`revision` 从 1 起，新版必须更大，然后覆盖这一份文件。旧修订留在 Git 历史里。浏览器在登录之后才解开；退出时丢掉口令。

### 简报

一天一份 Markdown。不分栏时，front matter 后面整篇就是简报。分栏时在同一文件里写三段，不要另存 JSON：

```markdown
<!-- section:world -->

## 国际新闻

正文。[原文](https://example.com)

<!-- section:web3 -->

## Web3 / 区块链

正文。

<!-- section:malaysia -->

## 马来西亚本地新闻

正文。
```

三段都要有。链接用 `https`，页面会在新标签页打开。

### 消息

一天一份 JSON：`{ "date", "messages": [{ "externalId", "sentAt", "text" }] }`。`date` 与文件名相同。

### 推送接口

`POST /api/ingest/messages`、`/api/ingest/diaries`、`/api/ingest/studies`、`/api/ingest/news` 都返回 `410`。它们不再保存任何内容。

`GET /api/days/YYYY-MM-DD` 仍从这些文件读。未登录时 `diary` 为 `null`。登录后这一天的日记只有密文，标题和正文要在浏览器里解开。`GET /api/feed` 只有消息、学习和简报。

## 谁要登录

- 公开：首页、新闻、学习、原始消息。首页不显示日记。
- 要口令：日记列表、日记正文、导出，以及接口里的日记字段。
- `GET /api/journal`、`GET /api/private/diaries`、`GET /api/private/export` 要登录。

手机里还会留一份备份，和这次部署里的内容合并。仓库是准的那一份。退出日记时，手机会清掉本地的日记备份。

## 日记和公开仓库

日记文件在这个公开仓库里，但标题和正文是 AES-256-GCM 密文。口令只在浏览器这个标签页里，用来登录和解开日记；服务器只保存原来的口令哈希，用来核对登录。

建议把 `lchina20010629-afk/mylife` 设成 Private。Vercel 可以部署私有仓库。

## 环境变量

运行网站不需要新的环境变量。`AUTH_SECRET` 可选：填写后用它签发日记登录 cookie；不填则用项目里自带的密钥。

## 外观

页眉的圆点可以换，选择记在这台手机上：

- 跟随系统：系统是浅色时用浅色经典，系统是深色时用夜色
- 浅色经典
- 夜色
- 暖纸
- 潮青

默认是跟随系统。

## 安装到手机

可以「添加到主屏幕」。新版本发布后，服务工作线程会立刻接管，清掉过期缓存，页面和公开接口都先走网络。已经打开的页面会自己刷新到新版本，不用你点更新。日记页面和日记接口不进缓存。
