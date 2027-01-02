<div align="center">

# dsh-pod-brief

**Plugin de análisis de show notes y tarjetas de capítulos de pódcast para DeepSeek Harness: analiza localmente RSS estándar, Apple Podcasts y Xiaoyuzhou, aplica límite de 150 MB con deduplicación SHA-256, planifica fragmentos por silencios para `dsh-avbrief` y exporta tarjetas `[MM:SS]`.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | **Español** | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Market Details](docs/MARKET-en.md)

</div>

`dsh-pod-brief` (ID de fila Cordis `perrylink-pod-brief`) evita los tiempos de espera al transcribir episodios largos y el trabajo manual de indexar capítulos. Analiza RSS XML, Apple Podcasts y show notes de Xiaoyuzhou de forma local, genera planes de corte alineados con silencios para `dsh-avbrief` y exporta tarjetas Markdown con marcas `[MM:SS]`.

## Inicio rápido

1. Instala el plugin en tu espacio de trabajo DSH:

```bash
dsh plugin --profile <name> add dsh-pod-brief
```

2. Verifica que `perrylink-pod-brief` esté montado en tu perfil:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-pod-brief'
```

3. Prueba tu primer prompt:

> Analiza estas show notes de pódcast, crea un plan de fragmentos de ~10 minutos alineados a silencios para `dsh-avbrief` y exporta una tarjeta de capítulos Markdown con marcas `[MM:SS]`.

Para desinstalar, ejecuta `dsh plugin --profile <name> remove dsh-pod-brief`.

## Capacidades principales

- **Análisis multiplataforma de RSS y show notes**: Extrae títulos, fechas, duración, tamaño de audio y líneas de tiempo `[MM:SS]` / `[HH:MM:SS]` de forma idempotente.
- **Límite de tamaño y deduplicación SHA-256**: Bloquea audios de más de 150 MB por defecto (hasta 500 MB) y calcula SHA-256 en archivos locales para detectar duplicados.
- **Planificación por silencios**: `pod_transcribe_chapters` ajusta los cortes a los `silencePointsSec` más cercanos (o divide uniformemente si se omiten) para `dsh-avbrief`.
- **Exportación de tarjetas `[MM:SS]`**: Escribe atómicamente tarjetas Markdown listas para `dsh-memento` o `dsh-read-inbox`.

## Comandos, herramientas e interfaz

Registra 4 herramientas principales sin Web UI independiente:

| Herramienta | Riesgo | Propósito |
| :--- | :--- | :--- |
| `pod_sync_feeds` | R1 (escritura local) | Analiza RSS estándar / Apple Podcasts / show notes de Xiaoyuzhou y los guarda de forma idempotente |
| `pod_fetch_episodes` | R1 (metadatos opcionales) | Consulta episodios sincronizados y verifica tamaño de audio local y hash SHA-256 |
| `pod_transcribe_chapters` | R0 (solo lectura) | Genera planes de fragmentos por silencios para `dsh-avbrief` y normaliza capítulos `[MM:SS]` |
| `pod_export_cards` | R1 (escritura local) | Exporta tarjetas resumen de capítulos en Markdown con marcas `[MM:SS]` |

## Configuración

No se requieren claves de configuración adicionales. `cordis.patch.yml` monta el plugin automáticamente:

```yaml
- insert:
    - id: perrylink-pod-brief
      name: 'dsh-pod-brief'
```

## Límites de seguridad y compatibilidad

- **Límite de privacidad de doble eje**: El aislamiento de ejecución es `Plugin Local-Only` (análisis, hashing, planificación y exportación locales sin tráfico saliente). El límite extremo a extremo es `Egress: Unknown (Host-Managed)`.
- **Alcance y límites**: No incluye modelos ASR pesados (delega en `dsh-avbrief`); límite de audio por defecto de 150 MB (máx. 500 MB).
- **Compatibilidad**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`; Node.js `^24.22.3 || >=26.13.1`; cero dependencias nativas.

## Desarrollo y licencia

```bash
pnpm install
pnpm run check
```

Publicado bajo la licencia [Apache-2.0](LICENSE).
