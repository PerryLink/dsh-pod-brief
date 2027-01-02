<div align="center">

# dsh-pod-brief

**Plugin d'analyse de show notes et de fiches de chapitres de podcast pour DeepSeek Harness : analyse localement RSS standard, Apple Podcasts et Xiaoyuzhou, applique un plafond de 150 Mo avec déduplication SHA-256, planifie les découpes sur silences pour `dsh-avbrief` et exporte des fiches `[MM:SS]`.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | **Français** | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Market Details](docs/MARKET-en.md)

</div>

`dsh-pod-brief` (ID Cordis `perrylink-pod-brief`) évite les dépassements de délai lors de la transcription de longs podcasts et l'indexation manuelle des chapitres. Il analyse localement RSS XML, Apple Podcasts et Xiaoyuzhou, produit un plan de découpe aligné sur les silences pour `dsh-avbrief` et exporte des fiches Markdown horodatées `[MM:SS]`.

## Démarrage rapide

1. Installez le plugin dans votre espace de travail DSH :

```bash
dsh plugin --profile <name> add dsh-pod-brief
```

2. Vérifiez que `perrylink-pod-brief` est monté dans votre profil :

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-pod-brief'
```

3. Premier essai :

> Analyse ces show notes de podcast, génère un plan de segments d'environ 10 minutes alignés sur les silences pour `dsh-avbrief` et exporte une fiche de chapitres Markdown avec horodatages `[MM:SS]`.

Pour désinstaller : `dsh plugin --profile <name> remove dsh-pod-brief`.

## Capacités clés

- **Analyse multi-plateforme RSS & show notes** : Extrait titres, dates, durées, taille audio et chronologies `[MM:SS]` / `[HH:MM:SS]` de manière idempotente.
- **Plafond de taille et déduplication SHA-256** : Bloque les fichiers audio au-delà de 150 Mo par défaut (jusqu'à 500 Mo) et calcule le hash SHA-256 localement.
- **Découpage aligné sur les silences** : `pod_transcribe_chapters` cale les coupures sur `silencePointsSec` (ou découpe uniformément) pour `dsh-avbrief`.
- **Export de fiches `[MM:SS]`** : Écrit atomiquement des fiches Markdown prêtes pour `dsh-memento` ou `dsh-read-inbox`.

## Commandes, outils et interface

Enregistre 4 outils principaux sans interface Web dédiée :

| Outil | Risque | Rôle |
| :--- | :--- | :--- |
| `pod_sync_feeds` | R1 (écriture locale) | Analyse RSS standard / Apple Podcasts / Xiaoyuzhou et enregistre de façon idempotente |
| `pod_fetch_episodes` | R1 (métadonnées optionnelles) | Recherche les épisodes synchronisés et vérifie taille locale et SHA-256 |
| `pod_transcribe_chapters` | R0 (lecture seule) | Planifie les segments sur silences pour `dsh-avbrief` et normalise `[MM:SS]` |
| `pod_export_cards` | R1 (écriture locale) | Exporte les fiches de chapitres Markdown avec horodatages `[MM:SS]` |

## Configuration

Aucune clé de configuration supplémentaire n'est requise. Le montage est géré automatiquement par `cordis.patch.yml` :

```yaml
- insert:
    - id: perrylink-pod-brief
      name: 'dsh-pod-brief'
```

## Limites de sécurité et compatibilité

- **Double axe de confidentialité** : Isolation d'exécution `Plugin Local-Only` (aucun appel réseau sortant par le plugin) ; frontière de bout en bout `Egress: Unknown (Host-Managed)`.
- **Portée et garde-fous** : Aucun modèle ASR lourd embarqué (délégué à `dsh-avbrief`) ; plafond audio par défaut de 150 Mo (max 500 Mo).
- **Compatibilité** : DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` ; Node.js `^24.22.3 || >=26.13.1` ; zéro dépendance native.

## Développement et licence

```bash
pnpm install
pnpm run check
```

Distribué sous licence [Apache-2.0](LICENSE).
