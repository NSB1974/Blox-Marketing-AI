import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createCounter, emptyCounts, validEvent } from '../analytics.mjs';

test('only named aggregate events are accepted', async () => {
  assert.equal(validEvent('home_view'), true);
  assert.equal(validEvent('arbitrary'), false);
  const dir = await mkdtemp(join(tmpdir(), 'blox-counts-'));
  try {
    const file = join(dir, 'counts.json');
    const counter = createCounter(file);
    assert.deepEqual(await counter.snapshot(), emptyCounts());
    await Promise.all([counter.record('home_view'), counter.record('home_view'), counter.record('platform_visit')]);
    assert.equal((await createCounter(file).snapshot()).home_view, 2);
    assert.equal((await counter.snapshot()).platform_visit, 1);
    await assert.rejects(counter.record('unknown'));
  } finally { await rm(dir, { recursive: true, force: true }); }
});
