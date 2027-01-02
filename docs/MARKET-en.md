# dsh-pod-brief — Market Details

**Podcast Show Notes & Chapter Cards**: Locally parses standard podcast RSS, Apple Podcasts, and Xiaoyuzhou show notes, enforces a 150 MB audio size guardrail with SHA-256 deduplication, plans silence-aligned chunks for `dsh-avbrief`, and exports `[MM:SS]` timestamped Markdown chapter cards.

## Problem Solved

Feeding 1–2 hour podcast episodes directly into transcription pipelines often triggers timeouts or memory spikes, while manually extracting show-note timelines is tedious. `dsh-pod-brief` (Cordis row ID `perrylink-pod-brief`) streamlines feed ingestion, audio deduplication, silence-aligned chunk planning, and chapter card export into 4 deterministic local tools with zero native dependencies.

## Registered Tools

| Tool | Risk Level | Purpose |
| :--- | :---: | :--- |
| `pod_sync_feeds` | R1 (local write) | Parses standard RSS, Apple Podcasts, or Xiaoyuzhou show notes and stores episodes idempotently |
| `pod_fetch_episodes` | R1 (optional metadata write) | Queries synced episodes and verifies attached local audio size and SHA-256 hash |
| `pod_transcribe_chapters` | R0 (read-only) | Generates silence-aligned chunk plans for `dsh-avbrief` and normalizes `[MM:SS]` chapters |
| `pod_export_cards` | R1 (local write) | Exports structured Markdown chapter summary cards with `[MM:SS]` timestamps |

## Security & Privacy Boundaries

- **Execution Isolation (Plugin Local-Only)**: Parsing, SHA-256 hashing, chunk planning, and Markdown export all run locally with zero outbound requests from the plugin.
- **End-to-End Data Boundary (Host-Managed)**: Extracted show notes and chapter summaries enter the host LLM context according to the host model endpoint configuration.
- **Guardrails**: Default 150 MB audio cap (configurable up to 500 MB); no bundled heavy ASR model—transcription delegates cleanly to `dsh-avbrief`.

## Compatibility & Interop

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Ecosystem**: Pairs with `dsh-avbrief` (local chunk transcription), `dsh-memento` (long-term knowledge), and `dsh-read-inbox` (unified reading/listening inbox).
- **License**: [Apache-2.0](../LICENSE)
