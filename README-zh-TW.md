<div align="center">

# dsh-pod-brief

**面向 DeepSeek Harness 的播客精讀與章節速覽卡外掛：本地解析標準 RSS、Apple Podcasts 與小宇宙 Show Notes，提供 150 MB 音訊體積護欄與 SHA-256 去重、靜音點切分計畫（銜接 `dsh-avbrief`）及 `[MM:SS]` 章節卡匯出。**

[简体中文](README.md) | [English](README-en.md) | **繁體中文** | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [市場詳情](docs/MARKET-zh.md)

</div>

`dsh-pod-brief`（Cordis 行 ID `perrylink-pod-brief`）專為播客深度聽眾、研究員與創作者設計。長播客直接送入轉寫容易逾時，手動整理時間軸又繁瑣；本外掛在本地解析 RSS XML、Apple Podcasts 與小宇宙 Show Notes，依靜音點產生適配 `dsh-avbrief` 的分段轉寫計畫，並匯出含 `[MM:SS]` 時間戳的 Markdown 章節速覽卡。

## 快速上手

1. 在 DSH 工作區安裝外掛：

```bash
dsh plugin --profile <name> add dsh-pod-brief
```

2. 確認 profile 已掛載 `perrylink-pod-brief`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-pod-brief'
```

3. 安裝後第一句試試：

> 解析這段小宇宙播客的 Show Notes，結合靜音點產生每段約 10 分鐘的 `dsh-avbrief` 轉寫切分計畫，並匯出一份含 `[MM:SS]` 時間戳的章節速覽卡。

解除安裝請執行 `dsh plugin --profile <name> remove dsh-pod-brief`。

## 核心能力

- **三平台 Show Notes 與 RSS 解析**：擷取單集標題、日期、時長、音訊大小與 `[MM:SS]` / `[HH:MM:SS]` 時間軸，並以雜湊冪等去重。
- **體積護欄與 SHA-256 去重**：預設攔截超過 150 MB 的音訊（最高可調至 500 MB），掛載本地音訊時自動計算 SHA-256 辨識重複檔案。
- **靜音點對齊切分計畫**：`pod_transcribe_chapters` 依 `silencePointsSec` 吸附最近靜音點切分（未提供時自動等分），銜接 `dsh-avbrief` 本地轉寫。
- **`[MM:SS]` 章節速覽卡匯出**：原子寫入結構化 Markdown 章節卡，方便歸檔至 `dsh-memento` 或 `dsh-read-inbox`。

## 命令、工具與介面

外掛註冊 4 個核心工具，無獨立 Web UI：

| 工具名 | 權限/風險 | 用途 |
| :--- | :--- | :--- |
| `pod_sync_feeds` | R1（本地寫入） | 解析標準 RSS / Apple Podcasts / 小宇宙 Show Notes 並冪等入庫 |
| `pod_fetch_episodes` | R1（可選中繼資料寫入） | 檢索已同步單集，檢查本地音訊體積與 SHA-256 去重 |
| `pod_transcribe_chapters` | R0（唯讀） | 依靜音點產生適配 `dsh-avbrief` 的分段計畫並正規化 `[MM:SS]` 章節 |
| `pod_export_cards` | R1（本地寫入） | 匯出含 `[MM:SS]` 時間戳的播客章節速覽卡 Markdown |

## 配置

本外掛無需額外配置鍵，安裝後透過 `cordis.patch.yml` 自動掛載：

```yaml
- insert:
    - id: perrylink-pod-brief
      name: 'dsh-pod-brief'
```

## 安全邊界與相容性

- **雙軸隱私邊界**：執行隔離為 `Plugin Local-Only`（解析、雜湊、切分與匯出皆在本地完成，零外聯）；端到端資料邊界為 `Egress: Unknown (Host-Managed)`。
- **職責與體積護欄**：不內建大型語音模型，語音轉寫交由 `dsh-avbrief` 協同完成；預設音訊上限 150 MB（最高 500 MB）。
- **相容性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`；Node.js `^24.22.3 || >=26.13.1`；零原生相依。

## 開發與授權條款

```bash
pnpm install
pnpm run check
```

採用 [Apache-2.0](LICENSE) 授權條款發布。
