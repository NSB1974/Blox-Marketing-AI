import { readFile, writeFile, rename, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

export const eventNames = ['home_view', 'blox_view', 'platform_visit', 'blox_visit'];
export function emptyCounts() {
  return Object.fromEntries(eventNames.map(name => [name, 0]));
}
export function validEvent(name) {
  return typeof name === 'string' && eventNames.includes(name);
}
export function createCounter(file) {
  let counts;
  let queue = Promise.resolve();
  const ready = readFile(file, 'utf8').then(raw => {
    const saved = JSON.parse(raw);
    counts = Object.fromEntries(eventNames.map(name => [name, Number.isSafeInteger(saved[name]) && saved[name] >= 0 ? saved[name] : 0]));
  }).catch(error => {
    if (error.code !== 'ENOENT') throw error;
    counts = emptyCounts();
  });
  return {
    async snapshot() { await ready; await queue; return { ...counts }; },
    async record(name) {
      if (!validEvent(name)) throw new Error('Unknown event.');
      await ready;
      const operation = queue.then(async () => {
        const next = { ...counts, [name]: counts[name] + 1 };
        await mkdir(dirname(file), { recursive: true });
        await writeFile(file + '.tmp', JSON.stringify(next, null, 2));
        await rename(file + '.tmp', file);
        counts = next;
      });
      queue = operation.catch(() => {});
      await operation;
    }
  };
}
