import { describe, test } from 'vitest';
import { LRUCache } from './LRUCache.js';

const CAPACITY = 1_000;
const NUM_OPERATIONS = 10_000;

function filledCache(): LRUCache<number, number> {
  const cache = new LRUCache<number, number>(CAPACITY);
  for (let i = 0; i < CAPACITY; i++) {
    cache.set(i, i);
  }
  return cache;
}

// CodSpeed's CPU simulation in CI is far slower than a native run
describe('LRUCache', { timeout: 300_000 }, () => {
  test('set', async ({ bench }) => {
    await bench.compare(
      bench('set: insert with eviction', () => {
        const cache = new LRUCache<number, number>(CAPACITY);
        for (let i = 0; i < NUM_OPERATIONS; i++) {
          cache.set(i, i);
        }
      }),

      bench('set: update existing keys', () => {
        const cache = filledCache();
        for (let i = 0; i < NUM_OPERATIONS; i++) {
          cache.set(i % CAPACITY, i);
        }
      }),
    );
  });

  test('get', async ({ bench }) => {
    const cache = filledCache();
    await bench.compare(
      bench('get: hits', () => {
        for (let i = 0; i < NUM_OPERATIONS; i++) {
          cache.get(i % CAPACITY);
        }
      }),

      bench('get: misses', () => {
        for (let i = 0; i < NUM_OPERATIONS; i++) {
          cache.get(CAPACITY + i);
        }
      }),
    );
  });

  test('mixed', async ({ bench }) => {
    const cache = filledCache();
    await bench('mixed: 80% get / 20% set', () => {
      // Deterministic key sequence over twice the capacity, so about half the reads miss.
      let key = 0;
      for (let i = 0; i < NUM_OPERATIONS; i++) {
        key = (key * 1_103 + 12_345) % (CAPACITY * 2);
        if (i % 5 === 0) {
          cache.set(key, i);
        } else {
          cache.get(key);
        }
      }
    }).run();
  });

  test('delete', async ({ bench }) => {
    await bench('delete', () => {
      const cache = filledCache();
      for (let i = 0; i < CAPACITY; i++) {
        cache.delete(i);
      }
    }).run();
  });
});
