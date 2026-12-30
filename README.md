# dsh-pod-brief

[![npm version](https://img.shields.io/npm/v/dsh-pod-brief?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-pod-brief)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-pod-brief?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-pod-brief?ref=badge)

简体中文 | [English](README-en.md)

**面向 DeepSeek Harness 的播客精读与章节速览卡插件：支持标准 RSS、Apple Podcasts 与小宇宙 Show Notes 解析、体积上限与音频 SHA-256 去重、静音点切分计划（无缝衔接 `dsh-avbrief`）及 `[MM:SS]` 章节卡导出。**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero native deps
<!-- /automd:compat -->

> **双轴隐私边界**：轴1 执行隔离：`Plugin Local-Only`（RSS/Show Notes 解析、音频哈希校验、静音切分规划与 Markdown 章节卡导出均在本地完成，零外联）；轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（单集 Show Notes 与章节卡片摘要会进入宿主 LLM 上下文，取决于宿主机模型端点）。

## 简介

`dsh-pod-brief`（Cordis 行 ID `perrylink-pod-brief`）面向播客深度听众、行业研究员与创作者。一两小时的长播客直接丢给转写工具容易超时爆内存，而手动整理 Show Notes 时间轴又非常繁琐。本插件统一解析标准播客 RSS XML、Apple Podcasts 订阅源与小宇宙 Show Notes，内置 150 MB 音频体积上限护栏与 SHA-256 音频去重，围绕静音点生成适配本地 `dsh-avbrief` 的分段转写计划，并一键输出带 `[MM:SS]` 精准时间戳的 Markdown 章节速览卡。

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-pod-brief
```

2. 确认 profile 中已挂载 `perrylink-pod-brief`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-pod-brief'
```

### 装完后第一句试试

> 解析这段小宇宙播客的 Show Notes，结合静音点生成每段约 10 分钟的 `dsh-avbrief` 转写切分计划，并导出一份带 `[MM:SS]` 时间戳的章节速览卡。

卸载请执行 `dsh plugin --profile <name> remove dsh-pod-brief`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **三平台 Show Notes 与 RSS 解析**：自动提取单集标题、发布日期、时长、音频体积及 `[MM:SS]` / `[HH:MM:SS]` 章节时间轴。
- **体积上限护栏 + 音频 SHA-256 去重**：默认拦截超过 150 MB 的超大音频，挂载本地音频时自动计算 SHA-256 识别重复文件。
- **静音点对齐切分计划**：`pod_transcribe_chapters` 在目标分段窗口（如 600 秒）附近吸附最近静音点切分，避免在说话正中间硬切导致转写丢词。
- **`[MM:SS]` 章节速览卡导出**：生成结构清晰、可直接归档到知识库或长期记忆的带时间戳 Markdown 笔记。

## 工作原理

`pod_sync_feeds` 将 RSS XML 或小宇宙 Show Notes 幂等入库并解析章节时间轴；`pod_fetch_episodes` 检索单集并校验关联本地音频的体积与 SHA-256；`pod_transcribe_chapters` 输出静音对齐分段清单交由 `dsh-avbrief` 本地转写；`pod_export_cards` 汇总各章要点原子写入 Markdown 卡片文件。

## 命令、工具与界面

插件注册 4 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| --- | --- | --- |
| `pod_sync_feeds` | R1（本地写入） | 解析标准 RSS / Apple Podcasts / 小宇宙 Show Notes 并幂等入库（带体积上限） |
| `pod_fetch_episodes` | R1（可选元数据写） | 检索已同步单集，并可挂载本地音频做体积闸门检查与 SHA-256 去重 |
| `pod_transcribe_chapters` | R0（只读） | 基于静音点生成适配 `dsh-avbrief` 的音频分段计划并归一化 `[MM:SS]` 章节 |
| `pod_export_cards` | R1（本地写入） | 导出带 `[MM:SS]` 精准时间戳的播客章节速览卡 Markdown |

## 配置

```yaml
- insert:
    - id: perrylink-pod-brief
      name: 'dsh-pod-brief'
```

## 安全边界、权限与已知限制

- **不内置巨型语音模型**：语音转写职责交由 `dsh-avbrief`（本地 Whisper/FunASR）协同完成，保持本插件零原生依赖、秒级安装。
- **音频体积护栏**：默认 150 MB 上限（最高可调至 500 MB），防止数小时无损音频撑爆磁盘或内存。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **Peer Dependencies**：`@deepseek-ai/dsh-tools >=0.4.0-rc.1 <0.5.0-0`、`@deepseek-ai/cordis >=4.0.5 <5.0.0`

## FAQ

- **没有静音点数组也能生成分段计划吗？**
  可以。未传入 `silencePointsSec` 时自动按目标分段时长等分，传入静音点后则自动吸附至最近静音处切分。
- **支持 `HH:MM:SS` 超过一小时的长播客时间戳吗？**
  支持，自动规范化为 `MM:SS` 或 `HH:MM:SS` 格式。
- **重复导入同一期小宇宙 Show Notes 会重复建条目吗？**
  不会，按播客名+标题+日期哈希幂等去重。

## 生态与互操作

可与 `dsh-avbrief`（本地音频分段转写）、`dsh-memento`（长期知识沉淀）及 `dsh-read-inbox`（统一阅读/听觉收件箱）协同使用。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 Apache-2.0 许可证发布。

<!-- automd:footer -->
© PerryLink · Apache-2.0 · `dsh-pod-brief`
<!-- /automd:footer -->
