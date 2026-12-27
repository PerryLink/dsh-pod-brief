import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  buildSilenceChunkPlan,
  exportChapterCards,
  fetchEpisodes,
  syncPodcastFeeds,
} from '../dist/core/engine.js';
import { apply, inject, name } from '../dist/plugin/index.js';

test('pod-brief RSS/Xiaoyuzhou parsing, SHA-256 dedup, silence chunking & [MM:SS] cards', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-pod-brief-'));
  try {
    const storePath = join(dir, 'pods.json');
    const synced = syncPodcastFeeds({
      storePath,
      sourcePlatform: 'xiaoyuzhou',
      feedTitle: '科技早知道',
      rawContent: 'EP42 AI Agent 工程化实战\n00:00 开场与背景\n12:30 本地插件生态设计\n28:45 总结与展望',
    });
    assert.equal(synced.added, 1);

    const listed = fetchEpisodes({ storePath });
    assert.equal(listed.episodes.length, 1);
    const ep = listed.episodes[0];
    assert.equal(ep.chapters.length, 3);
    assert.equal(ep.chapters[1].timestamp, '12:30');

    const audioFile = join(dir, 'ep42.mp3');
    writeFileSync(audioFile, Buffer.alloc(1024, 7));
    const attached = fetchEpisodes({
      storePath,
      attachAudioPath: { episodeId: ep.id, filePath: audioFile, maxFileMb: 10 },
    });
    assert.equal(attached.audioAttachmentResult?.sha256.length, 64);

    const plan = buildSilenceChunkPlan({
      durationSeconds: 1800,
      silencePointsSec: [585, 1190, 1790],
      targetChunkSeconds: 600,
      chapters: ep.chapters,
    });
    assert.equal(plan.targetTool, 'dsh-avbrief');
    assert.equal(plan.chunks[0].endSec, 585);

    const mdPath = join(dir, 'cards.md');
    const exported = exportChapterCards({
      storePath,
      episodeId: ep.id,
      summariesByChapter: { '12:30': '纯 TS 无原生依赖架构要点' },
      outputPath: mdPath,
    });
    assert.equal(exported.cardCount, 3);
    assert.ok(readFileSync(mdPath, 'utf8').includes('[12:30]'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('plugin entry registers 4 tools', () => {
  assert.equal(name, 'dsh-pod-brief');
  assert.deepEqual(inject, ['tools']);
  const registered = [];
  let cleanup;
  apply({
    fiber: { uid: 5, signal: { aborted: false } },
    tools: {
      register(t) {
        registered.push(t.name);
        return () => {};
      },
    },
    effect(fn) {
      cleanup = fn();
    },
  });
  assert.equal(registered.length, 4);
  cleanup();
});
