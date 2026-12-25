import { describe, test } from 'vitest';
import { Mutex } from './Mutex.js';

const NUM_TASKS = 1_000;

// CodSpeed's CPU simulation in CI is far slower than a native run
describe('Mutex', { timeout: 300_000 }, () => {
  test('lock', async ({ bench }) => {
    await bench.compare(
      bench('lock: uncontended', async () => {
        const mutex = new Mutex({ count: 0 });
        for (let i = 0; i < NUM_TASKS; i++) {
          const guard = mutex.lock();
          const data = await guard;
          data.value.count++;
          guard.release();
        }
      }),

      bench('lock: contended', async () => {
        const mutex = new Mutex({ count: 0 });
        const tasks = new Array<Promise<void>>(NUM_TASKS);
        for (let i = 0; i < NUM_TASKS; i++) {
          tasks[i] = (async (): Promise<void> => {
            const guard = mutex.lock();
            const data = await guard;
            data.value.count++;
            guard.release();
          })();
        }
        await Promise.all(tasks);
      }),
    );
  });

  test('tryLock', async ({ bench }) => {
    await bench('tryLock: held', async () => {
      const mutex = new Mutex({ count: 0 });
      const owner = mutex.lock();
      await owner;
      for (let i = 0; i < NUM_TASKS; i++) {
        const guard = mutex.tryLock();
        await guard;
        guard.release();
      }
      owner.release();
    }).run();
  });
});
