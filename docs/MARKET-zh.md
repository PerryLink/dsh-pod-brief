# dsh-pod-brief — 市场详情

**播客精读与章节速览卡插件**：本地解析标准播客 RSS、Apple Podcasts 与小宇宙 Show Notes，提供 150 MB 音频体积护栏与 SHA-256 去重、静音点对齐切分计划（无缝衔接 `dsh-avbrief`）以及带 `[MM:SS]` 时间戳的 Markdown 章节速览卡导出。

## 解决什么问题

1–2 小时的长播客直接丢给语音转写工具容易超时或爆内存，手动整理 Show Notes 与章节时间轴又繁琐易漏。`dsh-pod-brief`（Cordis 行 ID `perrylink-pod-brief`）把播客同步、音频去重、静音切分规划与章节卡片导出收敛为 4 个确定性本地工具，零原生依赖，开箱即用。

## 核心工具一览

| 工具名 | 风险等级 | 职责说明 |
| :--- | :---: | :--- |
| `pod_sync_feeds` | R1（本地写入） | 解析标准 RSS / Apple Podcasts / 小宇宙 Show Notes 并幂等入库（带体积上限） |
| `pod_fetch_episodes` | R1（可选元数据写） | 检索已同步单集，挂载本地音频做体积闸门检查与 SHA-256 去重 |
| `pod_transcribe_chapters` | R0（只读） | 基于静音点生成适配 `dsh-avbrief` 的音频分段计划并归一化 `[MM:SS]` 章节 |
| `pod_export_cards` | R1（本地写入） | 导出带 `[MM:SS]` 精准时间戳的播客章节速览卡 Markdown |

## 安全与隐私边界

- **执行隔离（Plugin Local-Only）**：Show Notes/RSS 解析、本地音频 SHA-256 哈希校验、静音点切分规划与 Markdown 章节卡导出均在本地完成，不发起外部网络请求。
- **端到端数据边界（Host-Managed）**：提取出的单集 Show Notes 与章节摘要会进入宿主 LLM 上下文，是否出网取决于宿主机模型端点配置。
- **体积与依赖护栏**：默认 150 MB 音频体积上限（最高可调至 500 MB）；不内置巨型语音模型，转写由 `dsh-avbrief` 协同完成。

## 兼容性与生态互操作

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **互操作**：可与 `dsh-avbrief`（本地分段转写）、`dsh-memento`（长期知识沉淀）和 `dsh-read-inbox`（统一阅读与听觉收件箱）配合使用。
- **许可证**：[Apache-2.0](../LICENSE)
