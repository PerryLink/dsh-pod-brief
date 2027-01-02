<div align="center">

# dsh-pod-brief

**Plugin de análise de show notes e cartões de capítulos de podcast para DeepSeek Harness: analisa localmente RSS padrão, Apple Podcasts e Xiaoyuzhou, aplica limite de 150 MB com deduplicação SHA-256, planeja cortes em silêncios para `dsh-avbrief` e exporta cartões `[MM:SS]`.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | **Português** | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.3` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Market Details](docs/MARKET-en.md)

</div>

`dsh-pod-brief` (ID Cordis `perrylink-pod-brief`) evita timeouts ao transcrever episódios longos e elimina a organização manual de capítulos. Analisa RSS XML, Apple Podcasts e show notes do Xiaoyuzhou localmente, gera planos de corte alinhados a silêncios para `dsh-avbrief` e exporta cartões Markdown com timestamps `[MM:SS]`.

## Início rápido

1. Instale o plugin no seu workspace DSH:

```bash
dsh plugin --profile <name> add dsh-pod-brief
```

2. Verifique se `perrylink-pod-brief` está montado no perfil:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-pod-brief'
```

3. Experimente o primeiro comando:

> Analise estas show notes de podcast, crie um plano de segmentos de ~10 minutos alinhados aos silêncios para o `dsh-avbrief` e exporte um cartão de capítulos em Markdown com marcas `[MM:SS]`.

Para desinstalar, execute `dsh plugin --profile <name> remove dsh-pod-brief`.

## Recursos principais

- **Análise multiplataforma de RSS e show notes**: Extrai títulos, datas, duração, tamanho de áudio e linhas do tempo `[MM:SS]` / `[HH:MM:SS]` com deduplicação idempotente.
- **Limite de tamanho e deduplicação SHA-256**: Bloqueia áudios acima de 150 MB por padrão (até 500 MB) e calcula SHA-256 de arquivos locais.
- **Planejamento alinhado a silêncios**: `pod_transcribe_chapters` ajusta cortes aos `silencePointsSec` mais próximos para o `dsh-avbrief`.
- **Exportação de cartões `[MM:SS]`**: Grava atomicamente cartões Markdown prontos para `dsh-memento` ou `dsh-read-inbox`.

## Comandos, ferramentas e interface

Registra 4 ferramentas principais sem Web UI própria:

| Ferramenta | Risco | Finalidade |
| :--- | :--- | :--- |
| `pod_sync_feeds` | R1 (escrita local) | Analisa RSS padrão / Apple Podcasts / Xiaoyuzhou e armazena de forma idempotente |
| `pod_fetch_episodes` | R1 (metadados opcionais) | Consulta episódios sincronizados e valida tamanho de áudio local e hash SHA-256 |
| `pod_transcribe_chapters` | R0 (somente leitura) | Planeja segmentos em silêncios para `dsh-avbrief` e normaliza capítulos `[MM:SS]` |
| `pod_export_cards` | R1 (escrita local) | Exporta cartões de capítulos em Markdown com timestamps `[MM:SS]` |

## Configuração

Nenhuma chave adicional é necessária. A montagem é feita automaticamente via `cordis.patch.yml`:

```yaml
- insert:
    - id: perrylink-pod-brief
      name: 'dsh-pod-brief'
```

## Limites de segurança e compatibilidade

- **Fronteira de privacidade em dois eixos**: Isolamento de execução `Plugin Local-Only` (sem conexões de saída pelo plugin); fronteira ponta a ponta `Egress: Unknown (Host-Managed)`.
- **Escopo e limites**: Não embute modelos ASR pesados (delega ao `dsh-avbrief`); limite padrão de 150 MB (máx. 500 MB).
- **Compatibilidade**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`; Node.js `^24.22.3 || >=26.13.1`; zero dependências nativas.

## Desenvolvimento e licença

```bash
pnpm install
pnpm run check
```

Distribuído sob a licença [Apache-2.0](LICENSE).
