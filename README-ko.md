<div align="center">

# dsh-pod-brief

**DeepSeek Harness용 팟캐스트 정독 및 챕터 요약 카드 플러그인: 표준 RSS, Apple Podcasts, 샤오위저우 Show Notes를 로컬에서 파싱하고, 150 MB 용량 가드레일과 SHA-256 중복 제거, `dsh-avbrief`용 무음 구간 분할 계획, `[MM:SS]` 챕터 카드 내보내기를 제공합니다.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | **한국어** | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Market Details](docs/MARKET-en.md)

</div>

`dsh-pod-brief`(Cordis 행 ID `perrylink-pod-brief`)는 긴 팟캐스트 전사 시 발생하는 타임아웃과 수동 타임라인 정리 부담을 줄여줍니다. RSS XML, Apple Podcasts, 샤오위저우 Show Notes를 로컬에서 파싱하고 `dsh-avbrief`에 맞춘 무음 기준 분할 계획과 `[MM:SS]` Markdown 챕터 카드를 생성합니다.

## 빠른 시작

1. DSH 워크스페이스에 플러그인을 설치합니다:

```bash
dsh plugin --profile <name> add dsh-pod-brief
```

2. 프로필에 `perrylink-pod-brief`가 마운트되었는지 확인합니다:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-pod-brief'
```

3. 설치 후 첫 프롬프트 예시:

> 이 팟캐스트 Show Notes를 파싱하고, 무음 구간에 맞춰 약 10분 단위의 `dsh-avbrief` 분할 계획을 만든 뒤 `[MM:SS]` 타임스탬프 챕터 카드를 내보내 주세요.

제거는 `dsh plugin --profile <name> remove dsh-pod-brief`로 실행합니다.

## 핵심 기능

- **다중 플랫폼 RSS 및 Show Notes 파싱**: 에피소드 제목, 날짜, 길이, 오디오 크기 및 `[MM:SS]` / `[HH:MM:SS]` 챕터를 멱등적으로 추출합니다.
- **오디오 용량 가드레일 및 SHA-256 중복 제거**: 기본 150 MB(최대 500 MB) 초과 오디오를 차단하고 로컬 오디오 SHA-256 해시로 중복을 식별합니다.
- **무음 구간 정렬 분할 계획**: `pod_transcribe_chapters`가 `silencePointsSec` 근처 무음 지점에 맞춰 분할해 `dsh-avbrief` 전사를 돕습니다.
- **`[MM:SS]` 챕터 카드 내보내기**: `dsh-memento`나 `dsh-read-inbox`에 보관하기 좋은 Markdown 챕터 카드를 원자적으로 저장합니다.

## 명령어, 도구 및 UI

별도 Web UI 없이 4개의 핵심 도구를 등록합니다:

| 도구 이름 | 위험도 | 용도 |
| :--- | :--- | :--- |
| `pod_sync_feeds` | R1 (로컬 쓰기) | 표준 RSS / Apple Podcasts / 샤오위저우 Show Notes 파싱 및 멱등 저장 |
| `pod_fetch_episodes` | R1 (선택 메타 쓰기) | 동기화된 에피소드 조회 및 로컬 오디오 크기/SHA-256 검증 |
| `pod_transcribe_chapters` | R0 (읽기 전용) | 무음 기준 `dsh-avbrief` 분할 계획 생성 및 `[MM:SS]` 챕터 정규화 |
| `pod_export_cards` | R1 (로컬 쓰기) | `[MM:SS]` 타임스탬프가 포함된 Markdown 챕터 카드 내보내기 |

## 설정

별도의 설정 키가 필요하지 않으며 `cordis.patch.yml`을 통해 자동 마운트됩니다:

```yaml
- insert:
    - id: perrylink-pod-brief
      name: 'dsh-pod-brief'
```

## 보안 경계 및 호환성

- **이중 축 프라이버시 경계**: 실행 격리는 `Plugin Local-Only`(파싱, 해시, 분할, 내보내기 모두 로컬 실행, 외부 통신 없음)이며 종단 간 데이터 경계는 `Egress: Unknown (Host-Managed)`입니다.
- **범위 및 제한**: 대형 음성 모델은 포함하지 않으며 전사는 `dsh-avbrief`에 위임합니다. 기본 오디오 제한은 150 MB(최대 500 MB)입니다.
- **호환성**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`, 네이티브 의존성 없음.

## 개발 및 라이선스

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.
