# dsh-pod-brief 实拍截图分镜草案

> 本文件仅记录实拍规划；在 `docs/screenshots/` 下生成真实 `1440×900` PNG 前，**严禁**在 11 语 README 中插入占位 `<img>` 路径。

## 拍摄目录与规格

- 本机落盘目录：`C:\dshcap\dsh-pod-brief\`
- 分辨率与比例：`1440×900`（PNG，脱敏合成播客样例，不含真实私人订阅凭证或隐私路径）

## 3 图分镜计划

1. `01-sync-and-dedup.png` — 在 DSH 会话中调用 `pod_sync_feeds` 与 `pod_fetch_episodes`，展示小宇宙/RSS 合成样例单集解析、150 MB 体积护栏与 SHA-256 去重结果卡片。
2. `02-silence-chunk-plan.png` — 调用 `pod_transcribe_chapters` 展示静音点吸附切分计划（每段约 10 分钟）以及衔接 `dsh-avbrief` 的分段清单输出。
3. `03-chapter-cards-export.png` — 调用 `pod_export_cards` 后展示生成的 `[MM:SS]` 时间戳 Markdown 章节速览卡预览。
