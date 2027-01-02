<div align="center">

# dsh-pod-brief

**Плагин парсинга show notes и карточек глав подкастов для DeepSeek Harness: локально разбирает стандартный RSS, Apple Podcasts и Xiaoyuzhou, применяет лимит 150 МБ с дедупликацией SHA-256, планирует нарезку по паузам для `dsh-avbrief` и экспортирует карточки `[MM:SS]`.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | **Русский**

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Market Details](docs/MARKET-en.md)

</div>

`dsh-pod-brief` (ID строки Cordis `perrylink-pod-brief`) избавляет от таймаутов при транскрибации длинных выпусков и ручной разметки глав. Плагин локально разбирает RSS XML, Apple Podcasts и show notes Xiaoyuzhou, формирует план нарезки по паузам для `dsh-avbrief` и экспортирует Markdown-карточки с таймкодами `[MM:SS]`.

## Быстрый старт

1. Установите плагин в рабочую область DSH:

```bash
dsh plugin --profile <name> add dsh-pod-brief
```

2. Проверьте, что `perrylink-pod-brief` подключён в профиле:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-pod-brief'
```

3. Первый запрос для проверки:

> Разбери эти show notes подкаста, составь план нарезки по ~10 минут с привязкой к паузам для `dsh-avbrief` и экспортируй карточку глав в Markdown с таймкодами `[MM:SS]`.

Удаление: `dsh plugin --profile <name> remove dsh-pod-brief`.

## Основные возможности

- **Мультиплатформенный парсинг RSS и show notes**: Идемпотентно извлекает заголовки, даты, длительность, размер аудио и таймкоды `[MM:SS]` / `[HH:MM:SS]`.
- **Лимит размера и дедупликация SHA-256**: Блокирует аудио свыше 150 МБ по умолчанию (до 500 МБ) и вычисляет SHA-256 локальных файлов.
- **Планирование сегментов по паузам**: `pod_transcribe_chapters` привязывает разрезы к ближайшим `silencePointsSec` для `dsh-avbrief`.
- **Экспорт карточек `[MM:SS]`**: Атомарно сохраняет Markdown-карточки для `dsh-memento` или `dsh-read-inbox`.

## Команды, инструменты и интерфейс

Регистрирует 4 основных инструмента без отдельного Web UI:

| Инструмент | Риск | Назначение |
| :--- | :--- | :--- |
| `pod_sync_feeds` | R1 (локальная запись) | Парсит стандартный RSS / Apple Podcasts / Xiaoyuzhou и сохраняет идемпотентно |
| `pod_fetch_episodes` | R1 (опц. метаданные) | Ищет выпуски и проверяет размер локального аудио и SHA-256 |
| `pod_transcribe_chapters` | R0 (только чтение) | Строит план нарезки по паузам для `dsh-avbrief` и нормализует `[MM:SS]` |
| `pod_export_cards` | R1 (локальная запись) | Экспортирует Markdown-карточки глав с таймкодами `[MM:SS]` |

## Конфигурация

Дополнительные ключи конфигурации не требуются. Подключение выполняется автоматически через `cordis.patch.yml`:

```yaml
- insert:
    - id: perrylink-pod-brief
      name: 'dsh-pod-brief'
```

## Границы безопасности и совместимость

- **Двухосевая граница приватности**: Изоляция выполнения — `Plugin Local-Only` (все операции локальны, без исходящих запросов плагина); сквозная граница — `Egress: Unknown (Host-Managed)`.
- **Ограничения**: Тяжёлые ASR-модели не включены (делегируется `dsh-avbrief`); лимит аудио по умолчанию 150 МБ (макс. 500 МБ).
- **Совместимость**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`; Node.js `^24.22.3 || >=26.13.1`; без нативных зависимостей.

## Разработка и лицензия

```bash
pnpm install
pnpm run check
```

Распространяется под лицензией [Apache-2.0](LICENSE).
