import { describe, test } from 'vitest';
import { Batch } from './Batch.js';

const items = Array.from({ length: 10_000 }, (_, i) => i);

// Each benchmark returns a sum of the items it read, so the iteration cannot be optimized away.

// CodSpeed's CPU simulation in CI is far slower than a native run
describe('Batch', { timeout: 300_000 }, () => {
  test('from', async ({ bench }) => {
    await bench.compare(
      bench('from: size 100', () => {
        let sum = 0;
        for (const batch of Batch.from(items, 100)) {
          for (const item of batch) {
            sum += item.value;
          }
        }
        return sum;
      }),

      bench('from: size 100 with predicate', () => {
        let sum = 0;
        for (const batch of Batch.from(items, 100, (value) => value % 2 === 0)) {
          for (const item of batch) {
            sum += item.value;
          }
        }
        return sum;
      }),
    );
  });

  test('fromAsync', async ({ bench }) => {
    await bench('fromAsync: size 100', async () => {
      let sum = 0;
      for await (const batch of Batch.fromAsync(items, 100)) {
        for (const item of batch) {
          sum += item.value;
        }
      }
      return sum;
    }).run();
  });
});
