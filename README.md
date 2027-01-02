<div align="center">

# dsh-pod-brief

**面向 DeepSeek Harness 的播客精读与章节速览卡插件：本地解析标准 RSS、Apple Podcasts 与小宇宙 Show Notes，提供 150 MB 音频体积护栏与 SHA-256 去重、静音点切分计划（无缝衔接 `dsh-avbrief`）及 `[MM:SS]` 章节卡导出。**

**简体中文** | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.3` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [市场详情](docs/MARKET-zh.md)

</div>

`dsh-pod-brief`（Cordis 行 ID `perrylink-pod-brief`）面向播客深度听众、行业研究员与创作者。长播客直接丢给语音转写容易超时爆内存，手动整理时间轴又繁琐易漏；本插件纯本地解析 RSS XML、Apple Podcasts 与小宇宙 Show Notes，围绕静音点生成适配 `dsh-avbrief` 的分段转写计划，并一键导出带 `[MM:SS]` 精准时间戳的 Markdown 章节速览卡。

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-pod-brief
```

2. 确认 profile 中已挂载 `perrylink-pod-brief`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-pod-brief'
```

3. 装完后第一句试试：

> 解析这段小宇宙播客的 Show Notes，结合静音点生成每段约 10 分钟的 `dsh-avbrief` 转写切分计划，并导出一份带 `[MM:SS]` 时间戳的章节速览卡。

卸载请执行 `dsh plugin --profile <name> remove dsh-pod-brief`。也可在 DSH Desktop 内置市场中添加 PerryLink 社区目录源后浏览并确认安装。

## 核心能力

- **三平台 Show Notes 与 RSS 解析**：提取单集标题、发布日期、时长、音频体积及 `[MM:SS]` / `[HH:MM:SS]` 章节时间轴，按播客名、标题与日期哈希幂等去重。
- **体积护栏 + 音频 SHA-256 去重**：默认拦截超过 150 MB 的音频（最高可调至 500 MB），挂载本地音频时自动计算 SHA-256 识别重复文件。
- **静音点对齐切分计划**：`pod_transcribe_chapters` 在目标分段窗口附近吸附最近静音点切分，未传入 `silencePointsSec` 时自动等分，衔接 `dsh-avbrief` 本地转写。
- **`[MM:SS]` 章节速览卡导出**：原子写入结构化 Markdown 章节卡，便于归档到 `dsh-memento` 或 `dsh-read-inbox`。

## 命令、工具与界面

插件注册 4 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| :--- | :--- | :--- |
| `pod_sync_feeds` | R1（本地写入） | 解析标准 RSS / Apple Podcasts / 小宇宙 Show Notes 并幂等入库（带体积上限） |
| `pod_fetch_episodes` | R1（可选元数据写） | 检索已同步单集，并可挂载本地音频做体积闸门检查与 SHA-256 去重 |
| `pod_transcribe_chapters` | R0（只读） | 基于静音点生成适配 `dsh-avbrief` 的音频分段计划并归一化 `[MM:SS]` 章节 |
| `pod_export_cards` | R1（本地写入） | 导出带 `[MM:SS]` 精准时间戳的播客章节速览卡 Markdown |

## 配置

本插件无需额外配置键，安装后通过 `cordis.patch.yml` 自动挂载：

```yaml
- insert:
    - id: perrylink-pod-brief
      name: 'dsh-pod-brief'
```

## 安全边界与兼容性

- **双轴隐私边界**：轴 1 执行隔离为 `Plugin Local-Only`（RSS/Show Notes 解析、SHA-256 校验、静音切分规划与 Markdown 导出均在本地完成，零外联）；轴 2 端到端数据边界为 `Egress: Unknown (Host-Managed)`（摘要进入宿主 LLM 上下文，取决于宿主模型端点）。
- **职责与体积护栏**：不内置巨型语音模型，语音转写交由 `dsh-avbrief` 完成；默认音频上限 150 MB（最高 500 MB）。
- **兼容性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）；Node.js `^24.22.3 || >=26.13.1`；零原生依赖。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证发布。
