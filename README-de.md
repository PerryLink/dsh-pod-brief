<div align="center">

# dsh-pod-brief

**Podcast-Show-Notes-Parser und Kapitelkarten-Plugin für DeepSeek Harness: parst Standard-RSS, Apple Podcasts und Xiaoyuzhou lokal, setzt ein 150-MB-Limit mit SHA-256-Deduplizierung durch, plant stillebasierte Segmente für `dsh-avbrief` und exportiert `[MM:SS]`-Kapitelkarten.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | **Deutsch** | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Market Details](docs/MARKET-en.md)

</div>

`dsh-pod-brief` (Cordis-Zeilen-ID `perrylink-pod-brief`) verhindert Timeouts beim Transkribieren langer Episoden und manuelle Kapitelpflege. Es parst RSS-XML, Apple Podcasts und Xiaoyuzhou-Show-Notes lokal, erstellt stillebasierte Segmentpläne für `dsh-avbrief` und exportiert Markdown-Kapitelkarten mit `[MM:SS]`-Zeitstempeln.

## Schnellstart

1. Plugin im DSH-Workspace installieren:

```bash
dsh plugin --profile <name> add dsh-pod-brief
```

2. Prüfen, ob `perrylink-pod-brief` im Profil eingebunden ist:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-pod-brief'
```

3. Erster Test-Prompt:

> Parse diese Podcast-Show-Notes, erstelle einen stillebasierten ~10-Minuten-Segmentplan für `dsh-avbrief` und exportiere eine Markdown-Kapitelkarte mit `[MM:SS]`-Zeitstempeln.

Deinstallation: `dsh plugin --profile <name> remove dsh-pod-brief`.

## Kernfunktionen

- **Plattformübergreifendes RSS- & Show-Notes-Parsing**: Extrahiert Titel, Datum, Dauer, Audiogröße und `[MM:SS]` / `[HH:MM:SS]`-Kapitel idempotent.
- **Größenlimit & SHA-256-Deduplizierung**: Blockiert Audio über 150 MB (bis 500 MB anpassbar) und prüft lokale Dateien per SHA-256 auf Duplikate.
- **Stillebasierte Segmentplanung**: `pod_transcribe_chapters` richtet Schnitte an `silencePointsSec` aus (oder teilt gleichmäßig) für `dsh-avbrief`.
- **`[MM:SS]`-Kapitelkarten-Export**: Schreibt strukturierte Markdown-Karten atomar für `dsh-memento` oder `dsh-read-inbox`.

## Befehle, Tools und UI

Registriert 4 Kern-Tools ohne eigene Web-UI:

| Tool | Risiko | Zweck |
| :--- | :--- | :--- |
| `pod_sync_feeds` | R1 (lokales Schreiben) | Parst Standard-RSS / Apple Podcasts / Xiaoyuzhou-Show-Notes idempotent |
| `pod_fetch_episodes` | R1 (optionale Metadaten) | Fragt synchronisierte Episoden ab und prüft lokale Audiogröße & SHA-256 |
| `pod_transcribe_chapters` | R0 (schreibgeschützt) | Erstellt stillebasierte `dsh-avbrief`-Segmentpläne und normalisiert `[MM:SS]` |
| `pod_export_cards` | R1 (lokales Schreiben) | Exportiert Markdown-Kapitelkarten mit `[MM:SS]`-Zeitstempeln |

## Konfiguration

Keine zusätzlichen Konfigurationsschlüssel erforderlich. Die Einbindung erfolgt automatisch über `cordis.patch.yml`:

```yaml
- insert:
    - id: perrylink-pod-brief
      name: 'dsh-pod-brief'
```

## Sicherheitsgrenzen und Kompatibilität

- **Zwei-Achsen-Datenschutzgrenze**: Ausführungsisolation `Plugin Local-Only` (alle Schritte lokal, keine ausgehenden Plugin-Anfragen); Ende-zu-Ende-Grenze `Egress: Unknown (Host-Managed)`.
- **Grenzen**: Kein schweres ASR-Modell gebündelt (delegiert an `dsh-avbrief`); Standard-Audiolimit 150 MB (max. 500 MB).
- **Kompatibilität**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`; Node.js `^24.22.3 || >=26.13.1`; keine nativen Abhängigkeiten.

## Entwicklung und Lizenz

```bash
pnpm install
pnpm run check
```

Veröffentlicht unter der [Apache-2.0](LICENSE)-Lizenz.
