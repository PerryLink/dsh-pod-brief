import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export interface ChapterCue {
  timestamp: string;
  seconds: number;
  title: string;
}

export interface PodcastEpisode {
  id: string;
  feedTitle: string;
  sourcePlatform: 'rss' | 'apple_podcasts' | 'xiaoyuzhou';
  title: string;
  pubDate: string;
  durationSeconds: number;
  enclosureBytes?: number;
  audioSha256?: string;
  showNotes: string;
  chapters: ChapterCue[];
}

export interface PodStore {
  schemaVersion: 1;
  episodes: PodcastEpisode[];
}

export interface ChunkPlanItem {
  chunkIndex: number;
  startSec: number;
  endSec: number;
  startLabel: string;
  endLabel: string;
  durationSec: number;
}

function atomicWrite(filePath: string, content: string): void {
  const abs = resolve(filePath);
  mkdirSync(dirname(abs), { recursive: true });
  const tmp = `${abs}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmp, content, 'utf8');
  renameSync(tmp, abs);
}

export function loadPodStore(storePath: string): PodStore {
  const abs = resolve(storePath);
  if (!existsSync(abs)) return { schemaVersion: 1, episodes: [] };
  const parsed = JSON.parse(readFileSync(abs, 'utf8')) as Partial<PodStore>;
  return { schemaVersion: 1, episodes: Array.isArray(parsed.episodes) ? parsed.episodes : [] };
}

export function savePodStore(storePath: string, store: PodStore): void {
  atomicWrite(storePath, JSON.stringify(store, null, 2) + '\n');
}

export function formatMmSs(totalSeconds: number): string {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function parseDurationSeconds(raw: string | undefined): number {
  if (!raw) return 0;
  const cleaned = raw.trim();
  if (/^\d+$/.test(cleaned)) return Number(cleaned);
  const parts = cleaned.split(':').map((p) => Number(p));
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return 0;
}

export function parseShowNotesChapters(showNotes: string): ChapterCue[] {
  const cues: ChapterCue[] = [];
  const lines = showNotes.replace(/\r\n/g, '\n').split('\n');
  for (const line of lines) {
    const m = /^\s*[\[(]?(\d{1,2}:\d{2}(?::\d{2})?)[\])]?\s*[-—–:：]?\s*(.+)$/.exec(line);
    if (!m) continue;
    const seconds = parseDurationSeconds(m[1]);
    const title = m[2].trim();
    if (title) {
      cues.push({ timestamp: formatMmSs(seconds), seconds, title });
    }
  }
  return cues.sort((a, b) => a.seconds - b.seconds);
}

export function syncPodcastFeeds(input: {
  storePath: string;
  sourcePlatform: 'rss' | 'apple_podcasts' | 'xiaoyuzhou';
  feedTitle?: string;
  rawContent: string;
  maxEnclosureMb?: number;
}): { added: number; skippedOversize: number; deduplicated: number; totalEpisodes: number } {
  const store = loadPodStore(input.storePath);
  const maxBytes = (input.maxEnclosureMb ?? 150) * 1024 * 1024;
  const existingIds = new Set(store.episodes.map((e) => e.id));

  let added = 0;
  let skippedOversize = 0;
  let deduplicated = 0;

  if (input.sourcePlatform === 'xiaoyuzhou' && !/<item>/i.test(input.rawContent)) {
    const lines = input.rawContent.replace(/\r\n/g, '\n').trim();
    const firstLine = lines.split('\n')[0]?.trim() || 'Xiaoyuzhou Episode';
    const id = createHash('sha256').update(`${input.feedTitle ?? 'xyz'}:${firstLine}`).digest('hex').slice(0, 12);
    if (existingIds.has(id)) {
      deduplicated += 1;
    } else {
      const chapters = parseShowNotesChapters(lines);
      const lastSec = chapters.length > 0 ? chapters[chapters.length - 1].seconds + 300 : 1800;
      store.episodes.push({
        id,
        feedTitle: input.feedTitle?.trim() || '小宇宙播客',
        sourcePlatform: 'xiaoyuzhou',
        title: firstLine,
        pubDate: new Date().toISOString().slice(0, 10),
        durationSeconds: lastSec,
        showNotes: lines,
        chapters,
      });
      existingIds.add(id);
      added += 1;
    }
  } else {
    const channelTitle =
      input.feedTitle?.trim() ||
      /<channel>[\s\S]*?<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i.exec(input.rawContent)?.[1]?.trim() ||
      'Podcast Feed';
    const itemRe = /<item>([\s\S]*?)<\/item>/gi;
    let m: RegExpExecArray | null;
    while ((m = itemRe.exec(input.rawContent)) !== null) {
      const block = m[1];
      const title = /<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i.exec(block)?.[1]?.trim() ?? 'Untitled Episode';
      const pubDate = /<pubDate>([\s\S]*?)<\/pubDate>/i.exec(block)?.[1]?.trim() ?? new Date().toISOString().slice(0, 10);
      const durStr = /<itunes:duration>([\s\S]*?)<\/itunes:duration>/i.exec(block)?.[1]?.trim();
      const lenStr = /<enclosure[^>]*length="(\d+)"/i.exec(block)?.[1];
      const enclosureBytes = lenStr ? Number(lenStr) : undefined;
      if (enclosureBytes && enclosureBytes > maxBytes) {
        skippedOversize += 1;
        continue;
      }
      const desc =
        /<description>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/description>/i
          .exec(block)?.[1]
          ?.replace(/<[^>]+>/g, '\n')
          .trim() ?? '';
      const id = createHash('sha256').update(`${channelTitle}:${title}:${pubDate}`).digest('hex').slice(0, 12);
      if (existingIds.has(id)) {
        deduplicated += 1;
        continue;
      }
      const chapters = parseShowNotesChapters(desc);
      store.episodes.push({
        id,
        feedTitle: channelTitle,
        sourcePlatform: input.sourcePlatform,
        title,
        pubDate,
        durationSeconds: parseDurationSeconds(durStr),
        enclosureBytes,
        showNotes: desc,
        chapters,
      });
      existingIds.add(id);
      added += 1;
    }
  }

  savePodStore(input.storePath, store);
  return { added, skippedOversize, deduplicated, totalEpisodes: store.episodes.length };
}

export function fetchEpisodes(input: {
  storePath: string;
  query?: string;
  attachAudioPath?: { episodeId: string; filePath: string; maxFileMb?: number };
  limit?: number;
}): {
  episodes: PodcastEpisode[];
  audioAttachmentResult?: { episodeId: string; sha256: string; bytes: number; dedupConflictEpisodeId: string | null };
} {
  const store = loadPodStore(input.storePath);
  let audioAttachmentResult:
    | { episodeId: string; sha256: string; bytes: number; dedupConflictEpisodeId: string | null }
    | undefined;

  if (input.attachAudioPath) {
    const { episodeId, filePath, maxFileMb } = input.attachAudioPath;
    const abs = resolve(filePath);
    const st = statSync(abs);
    const limitBytes = (maxFileMb ?? 150) * 1024 * 1024;
    if (st.size > limitBytes) {
      throw new Error(`SIZE_CEILING_EXCEEDED: ${st.size} bytes exceeds ${limitBytes} bytes ceiling`);
    }
    const sha256 = createHash('sha256').update(readFileSync(abs)).digest('hex');
    const conflict = store.episodes.find((e) => e.id !== episodeId && e.audioSha256 === sha256);
    const target = store.episodes.find((e) => e.id === episodeId);
    if (!target) throw new Error(`Episode not found: ${episodeId}`);
    target.audioSha256 = sha256;
    target.enclosureBytes = st.size;
    savePodStore(input.storePath, store);
    audioAttachmentResult = {
      episodeId,
      sha256,
      bytes: st.size,
      dedupConflictEpisodeId: conflict ? conflict.id : null,
    };
  }

  const q = (input.query ?? '').trim().toLowerCase();
  const limit = Math.min(Math.max(input.limit ?? 20, 1), 100);
  const episodes = store.episodes
    .filter((e) => !q || `${e.feedTitle} ${e.title} ${e.showNotes}`.toLowerCase().includes(q))
    .slice(0, limit);

  return { episodes, audioAttachmentResult };
}

export function buildSilenceChunkPlan(input: {
  durationSeconds: number;
  silencePointsSec?: number[];
  targetChunkSeconds?: number;
  chapters?: ChapterCue[];
}): {
  targetTool: 'dsh-avbrief';
  chunks: ChunkPlanItem[];
  normalizedChapters: ChapterCue[];
} {
  const total = Math.max(1, Math.floor(input.durationSeconds));
  const target = Math.max(60, Math.min(1800, input.targetChunkSeconds ?? 600));
  const silences = (input.silencePointsSec ?? []).filter((s) => s > 0 && s < total).sort((a, b) => a - b);

  const chunks: ChunkPlanItem[] = [];
  let cursor = 0;
  let idx = 0;

  while (cursor < total) {
    const idealEnd = Math.min(total, cursor + target);
    let chosenEnd = idealEnd;
    if (idealEnd < total && silences.length > 0) {
      const windowMin = cursor + Math.floor(target * 0.7);
      const windowMax = Math.min(total, cursor + Math.floor(target * 1.15));
      const candidate = silences
        .filter((s) => s >= windowMin && s <= windowMax)
        .sort((a, b) => Math.abs(a - idealEnd) - Math.abs(b - idealEnd))[0];
      if (candidate !== undefined) chosenEnd = candidate;
    }
    chunks.push({
      chunkIndex: idx,
      startSec: cursor,
      endSec: chosenEnd,
      startLabel: formatMmSs(cursor),
      endLabel: formatMmSs(chosenEnd),
      durationSec: chosenEnd - cursor,
    });
    cursor = chosenEnd;
    idx += 1;
  }

  const normalizedChapters =
    input.chapters && input.chapters.length > 0
      ? input.chapters.map((c) => ({ ...c, timestamp: formatMmSs(c.seconds) }))
      : chunks.map((c) => ({
          timestamp: c.startLabel,
          seconds: c.startSec,
          title: `Part ${c.chunkIndex + 1}`,
        }));

  return { targetTool: 'dsh-avbrief', chunks, normalizedChapters };
}

export function exportChapterCards(input: {
  storePath: string;
  episodeId: string;
  summariesByChapter?: Record<string, string>;
  outputPath?: string;
}): { episodeTitle: string; cardCount: number; outputPath: string | null; markdownPreview: string } {
  const store = loadPodStore(input.storePath);
  const ep = store.episodes.find((e) => e.id === input.episodeId);
  if (!ep) throw new Error(`Episode not found: ${input.episodeId}`);

  const lines = [
    `# ${ep.title}`,
    '',
    `- 播客源：${ep.feedTitle} (${ep.sourcePlatform})`,
    `- 发布日期：${ep.pubDate} | 时长：${formatMmSs(ep.durationSeconds)}`,
    '',
    '## 章节速览卡',
    '',
  ];

  const cues = ep.chapters.length > 0 ? ep.chapters : [{ timestamp: '00:00', seconds: 0, title: '全集概要' }];
  for (const cue of cues) {
    const note = input.summariesByChapter?.[cue.timestamp] ?? input.summariesByChapter?.[cue.title] ?? '待补充要点';
    lines.push(`- **[${cue.timestamp}] ${cue.title}**：${note}`);
  }

  const md = lines.join('\n') + '\n';
  let out: string | null = null;
  if (input.outputPath) {
    out = resolve(input.outputPath);
    atomicWrite(out, md);
  }
  return {
    episodeTitle: ep.title,
    cardCount: cues.length,
    outputPath: out,
    markdownPreview: md.slice(0, 2400),
  };
}
