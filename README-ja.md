<div align="center">

# dsh-pod-brief

**DeepSeek Harness 向けポッドキャスト精読・チャプターカードプラグイン：標準 RSS、Apple Podcasts、小宇宙の Show Notes をローカル解析し、150 MB サイズ制限と SHA-256 重複排除、`dsh-avbrief` 向け無音区間分割計画、`[MM:SS]` チャプターカード出力を提供します。**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | **日本語** | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.3` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Market Details](docs/MARKET-en.md)

</div>

`dsh-pod-brief`（Cordis 行 ID `perrylink-pod-brief`）は、長時間ポッドキャストの書き起こしタイムアウトやタイムライン整理の手間を解消します。RSS XML・Apple Podcasts・小宇宙の Show Notes をローカルで解析し、`dsh-avbrief` と連携する無音区間ベースの分割計画と `[MM:SS]` 付き Markdown チャプターカードを生成します。

## クイックスタート

1. DSH ワークスペースにプラグインをインストールします：

```bash
dsh plugin --profile <name> add dsh-pod-brief
```

2. プロファイルに `perrylink-pod-brief` が登録されていることを確認します：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-pod-brief'
```

3. 最初のプロンプト例：

> このポッドキャストの Show Notes を解析し、無音点に合わせて約 10 分単位の `dsh-avbrief` 分割計画を作成して、`[MM:SS]` タイムスタンプ付きチャプターカードを出力してください。

アンインストールは `dsh plugin --profile <name> remove dsh-pod-brief` です。

## 主な機能

- **複数プラットフォームの RSS / Show Notes 解析**：タイトル、公開日、再生時間、音声サイズ、`[MM:SS]` / `[HH:MM:SS]` チャプターを冪等に抽出・保存します。
- **サイズ上限ガードレールと SHA-256 重複排除**：既定 150 MB（最大 500 MB）で過大音声をブロックし、ローカル音声の SHA-256 ハッシュで重複を検出します。
- **無音点吸着による分割計画**：`pod_transcribe_chapters` が `silencePointsSec` に最も近い無音点で分割位置を調整し、`dsh-avbrief` へ渡せます。
- **`[MM:SS]` チャプターカード出力**：`dsh-memento` や `dsh-read-inbox` に保存しやすい Markdown カードをアトミックに書き出します。

## コマンド・ツール・UI

独立した Web UI は持たず、4 つのツールを登録します：

| ツール名 | リスク | 用途 |
| :--- | :--- | :--- |
| `pod_sync_feeds` | R1（ローカル書込） | 標準 RSS / Apple Podcasts / 小宇宙 Show Notes を解析し冪等に保存 |
| `pod_fetch_episodes` | R1（任意メタ書込） | 同期済みエピソードを検索し、ローカル音声のサイズと SHA-256 を検証 |
| `pod_transcribe_chapters` | R0（読取専用） | 無音点に基づく `dsh-avbrief` 向け分割計画と `[MM:SS]` チャプター正規化 |
| `pod_export_cards` | R1（ローカル書込） | `[MM:SS]` タイムスタンプ付き Markdown チャプターカードを出力 |

## 設定

追加の設定キーは不要です。`cordis.patch.yml` により自動でマウントされます：

```yaml
- insert:
    - id: perrylink-pod-brief
      name: 'dsh-pod-brief'
```

## セキュリティ境界と互換性

- **二軸プライバシー境界**：実行分離は `Plugin Local-Only`（解析・ハッシュ・分割計画・出力はすべてローカル実行、外部通信なし）、エンドツーエンド境界は `Egress: Unknown (Host-Managed)` です。
- **制約事項**：大型音声認識モデルは同梱せず、`dsh-avbrief` に委譲します。音声上限は既定 150 MB（最大 500 MB）です。
- **互換性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`、Node.js `^24.22.3 || >=26.13.1`、ネイティブ依存なし。

## 開発とライセンス

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスで公開されています。
