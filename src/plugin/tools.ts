import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  buildSilenceChunkPlan,
  exportChapterCards,
  fetchEpisodes,
  syncPodcastFeeds,
} from '../core/engine.js'

const MAX_OUTPUT_BYTES = 7800

function boundedJson(payload: unknown): string {
  const text = JSON.stringify(payload, null, 2)
  if (Buffer.byteLength(text, 'utf8') <= MAX_OUTPUT_BYTES) return text
  return `${text.slice(0, MAX_OUTPUT_BYTES - 80)}\n... [truncated to <=8KB]`
}

function text(value: string): { type: 'text'; text: string }[] {
  return [{ type: 'text', text: value }]
}

export function createPodBriefTools() {
  const syncFeedsTool = defineTool({
    name: 'pod_sync_feeds',
    description:
      'Parse standard RSS XML, Apple Podcasts feeds, or Xiaoyuzhou Show Notes into the local podcast store with size-ceiling protection and deduplication.',
    parameters: {
      storePath: { type: 'string', required: true, description: 'Local podcast store path' },
      sourcePlatform: { type: 'string', enum: ['rss', 'apple_podcasts', 'xiaoyuzhou'], required: true },
      feedTitle: { type: 'string' },
      rawContent: { type: 'string', required: true },
      maxEnclosureMb: { type: 'number', default: 150 },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    async execute(args) {
      return boundedJson(syncPodcastFeeds({ ...args, maxEnclosureMb: args.maxEnclosureMb ?? 150 }))
    },
  })

  const fetchEpisodesTool = defineTool({
    name: 'pod_fetch_episodes',
    description:
      'Query synced podcast episodes and optionally register a local audio file with size ceiling guard and SHA-256 duplicate detection.',
    parameters: {
      storePath: { type: 'string', required: true },
      query: { type: 'string' },
      attachAudioPath: {
        type: 'object',
        additionalProperties: false,
        properties: {
          episodeId: { type: 'string', required: true },
          filePath: { type: 'string', required: true },
          maxFileMb: { type: 'number', default: 150 },
        },
        description: 'Attach a local audio file to an episode',
      },
      limit: { type: 'integer', default: 20 },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: (args) => !args.attachAudioPath,
    async execute(args) {
      const attachAudioPath = args.attachAudioPath
        ? { ...args.attachAudioPath, maxFileMb: args.attachAudioPath.maxFileMb ?? 150 }
        : undefined
      return boundedJson(fetchEpisodes({ ...args, attachAudioPath, limit: args.limit ?? 20 }))
    },
  })

  const transcribeChaptersTool = defineTool({
    name: 'pod_transcribe_chapters',
    description:
      'Build a silence-aligned audio chunk plan for local dsh-avbrief transcription and normalize [MM:SS] chapter timestamps.',
    parameters: {
      durationSeconds: { type: 'number', required: true },
      silencePointsSec: { type: 'array', items: { type: 'number' } },
      targetChunkSeconds: { type: 'integer', default: 600 },
      chapters: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            timestamp: { type: 'string', required: true },
            seconds: { type: 'number', required: true },
            title: { type: 'string', required: true },
          },
        },
      },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return boundedJson(buildSilenceChunkPlan({ ...args, targetChunkSeconds: args.targetChunkSeconds ?? 600 }))
    },
  })

  const exportCardsTool = defineTool({
    name: 'pod_export_cards',
    description: 'Export [MM:SS] timestamped podcast chapter cards as clean Markdown.',
    parameters: {
      storePath: { type: 'string', required: true },
      episodeId: { type: 'string', required: true },
      summariesByChapter: {
        type: 'object',
        additionalProperties: true,
        description: 'Optional chapter title to summary map',
      },
      outputPath: { type: 'string' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: (args) => !args.outputPath,
    async execute(args) {
      return boundedJson(
        exportChapterCards({
          ...args,
          summariesByChapter: args.summariesByChapter as Record<string, string> | undefined,
        }),
      )
    },
  })

  return [syncFeedsTool, fetchEpisodesTool, transcribeChaptersTool, exportCardsTool]
}
