# dsh-pod-brief

[简体中文](README.md) | English

> Podcast RSS feed monitor, episode metadata harvester, chaptered transcript indexer, and knowledge-card exporter (`perrylink-pod-brief`).

<!-- automd:compat -->
- **DSH Compatibility**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Data Flow**: Local-first RSS/transcript store; fetches user-subscribed RSS feeds only when requested
- **License**: Apache-2.0
<!-- /automd:compat -->

## Overview

`dsh-pod-brief` turns long-form podcasts into structured, timestamped reading briefs and knowledge cards. Sync your favorite podcast RSS feeds, pull episode show notes, organize transcripts into navigable chapters with timestamps, and export concise Markdown cards to your PKM system.

## Quick Start

Install the plugin in DeepSeek Harness:

```bash
dsh plugin add dsh-pod-brief
```

Or configure it in `cordis.patch.yml`:

```yaml
plugins:
  perrylink-pod-brief:
    dataDir: ~/.dsh/pod-brief
```

**First prompt to try**:

> Sync my subscribed AI podcast feeds, fetch the latest 5 episodes, structure this transcript into timestamped chapters, and export Markdown knowledge cards.

## Core Capabilities

- **Podcast RSS/OPML Feed Sync**: Tracks subscribed feeds and detects newly published episodes (`pod_sync_feeds`).
- **Episode & Show-Notes Fetcher**: Retrieves durations, publication dates, audio URLs, and show-note links (`pod_fetch_episodes`).
- **Timestamped Chapter Structuring**: Segments transcripts or subtitles into labeled chapters with `[HH:MM:SS]` anchors (`pod_transcribe_chapters`).
- **Knowledge Card Export**: Generates structured Markdown summary cards ready for Obsidian, Yuque, or Read Inbox (`pod_export_cards`).

## How It Works

1. Register or sync podcast feeds via `pod_sync_feeds`.
2. Pull recent episodes and show notes via `pod_fetch_episodes`.
3. Segment transcripts into chapters (`pod_transcribe_chapters`) and export reusable cards (`pod_export_cards`).

## Tools

| Tool | Purpose | Side Effects |
| --- | --- | --- |
| `pod_sync_feeds` | Sync local OPML/RSS podcast subscriptions and detect new episodes | Writes local feed index |
| `pod_fetch_episodes` | Retrieve episode metadata, durations, and show notes | Read-only / updates cache |
| `pod_transcribe_chapters` | Structure episode transcripts into timestamped topical chapters | Read-only / writes chapter JSON |
| `pod_export_cards` | Export structured Markdown knowledge cards with timestamps and takeaways | Writes Markdown files |

## Configuration

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `dataDir` | `string` | `~/.dsh/pod-brief` | Local directory for feed cache, chapters, and exported cards |

## Security & Privacy Boundaries

- **User-Controlled Subscriptions**: Only accesses feeds or local transcript files you explicitly supply.
- **No Cloud Audio Upload**: Local transcripts and notes remain on your machine.

## Compatibility

Tested against DeepSeek Harness `0.4.0-rc.1`, `@deepseek-ai/cordis` `4.2.x`, and Node.js `24.9+`.

## FAQ

**Can I use it offline with local SRT/VTT or Whisper transcripts?**
Yes. Pass local transcript files directly to `pod_transcribe_chapters` and `pod_export_cards` without any network calls.

## Ecosystem

Part of the **PerryLink DSH Plugin Ecosystem**. Pairs with `dsh-read-inbox`, `dsh-cut-edl`, and `dsh-yuque-sync`.

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under the **Apache-2.0** License.

<!-- automd:footer -->
