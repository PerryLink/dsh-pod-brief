<div align="center">

# dsh-pod-brief

**Podcast show-notes parser and chapter card plugin for DeepSeek Harness: locally parses standard RSS, Apple Podcasts, and Xiaoyuzhou show notes, enforces a 150 MB audio cap with SHA-256 deduplication, plans silence-aligned chunks for `dsh-avbrief`, and exports `[MM:SS]` chapter cards.**

[简体中文](README.md) | **English** | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Market Details](docs/MARKET-en.md)

</div>

`dsh-pod-brief` (Cordis row ID `perrylink-pod-brief`) is built for podcast researchers, deep listeners, and creators. Long episodes often time out in transcription pipelines and take tedious manual work to index. This plugin parses RSS XML, Apple Podcasts feeds, and Xiaoyuzhou show notes locally, builds silence-aligned chunk plans for `dsh-avbrief`, and exports Markdown chapter cards with `[MM:SS]` timestamps.

## Quick Start

1. Install the plugin in your DSH workspace:

```bash
dsh plugin --profile <name> add dsh-pod-brief
```

2. Verify `perrylink-pod-brief` is mounted in your profile:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-pod-brief'
```

3. Try your first prompt:

> Parse these Xiaoyuzhou podcast show notes, build a ~10-minute silence-aligned chunk plan for `dsh-avbrief`, and export a Markdown chapter card with `[MM:SS]` timestamps.

Uninstall with `dsh plugin --profile <name> remove dsh-pod-brief`. You can also browse and install via the PerryLink catalog source in DSH Desktop Market.

## Core Capabilities

- **Multi-Platform RSS & Show-Notes Parsing**: Extracts episode titles, publish dates, durations, audio sizes, and `[MM:SS]` / `[HH:MM:SS]` chapter timelines with idempotent deduplication.
- **Audio Size Guardrail & SHA-256 Deduplication**: Blocks audio over 150 MB by default (adjustable up to 500 MB) and hashes attached local audio with SHA-256 to catch duplicates.
- **Silence-Aligned Chunk Planning**: `pod_transcribe_chapters` snaps chunk boundaries to nearby `silencePointsSec` (or splits evenly when omitted) for seamless local transcription with `dsh-avbrief`.
- **`[MM:SS]` Chapter Card Export**: Atomically writes structured Markdown chapter cards ready for `dsh-memento` or `dsh-read-inbox`.

## Commands, Tools & UI

Registers 4 core tools with no standalone Web UI:

| Tool | Risk Level | Purpose |
| :--- | :--- | :--- |
| `pod_sync_feeds` | R1 (local write) | Parses standard RSS / Apple Podcasts / Xiaoyuzhou show notes and stores them idempotently |
| `pod_fetch_episodes` | R1 (optional metadata write) | Queries synced episodes and verifies attached local audio size and SHA-256 hash |
| `pod_transcribe_chapters` | R0 (read-only) | Plans silence-aligned chunks for `dsh-avbrief` and normalizes `[MM:SS]` chapters |
| `pod_export_cards` | R1 (local write) | Exports timestamped `[MM:SS]` podcast chapter summary cards in Markdown |

## Configuration

No extra configuration keys are required. Mounting is handled automatically by `cordis.patch.yml`:

```yaml
- insert:
    - id: perrylink-pod-brief
      name: 'dsh-pod-brief'
```

## Security Boundaries & Compatibility

- **Dual-Axis Privacy Boundary**: Axis 1 Execution Isolation is `Plugin Local-Only` (all parsing, SHA-256 hashing, chunk planning, and Markdown export run locally with zero outbound network calls). Axis 2 End-to-End Data Boundary is `Egress: Unknown (Host-Managed)` (summaries enter the host LLM context according to your host model endpoint).
- **Scope & Guardrails**: Ships no bundled heavy ASR model—transcription delegates to `dsh-avbrief`; default audio cap is 150 MB (max 500 MB).
- **Compatibility**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode); Node.js `^24.22.3 || >=26.13.1`; zero native dependencies.

## Development & License

```bash
pnpm install
pnpm run check
```

Released under the [Apache-2.0](LICENSE) license.
