import { describe, test } from 'vitest';
import { Deque } from './Deque.js';

// A large number of operations to get meaningful benchmark data
const NUM_OPERATIONS = 10_000;

// CodSpeed's CPU simulation in CI is far slower than a native run
describe('Deque vs. Array Performance', { timeout: 300_000 }, () => {
  // ==========================================================
  // Suite 1: Adding elements to the back
  // ==========================================================
  test('push: Add to Back', async ({ bench }) => {
    await bench.compare(
      bench('Array#push', () => {
        const arr: number[] = [];
        for (let i = 0; i < NUM_OPERATIONS; i++) {
          arr.push(i);
        }
      }),

      bench('Deque#push', () => {
        const deque = new Deque<number>();
        for (let i = 0; i < NUM_OPERATIONS; i++) {
          deque.push(i);
        }
      }),
    );
  });

  // ==========================================================
  // Suite 2: Adding elements to the front
  // ==========================================================
  test('unshift: Add to Front', async ({ bench }) => {
    await bench.compare(
      bench('Array#unshift', () => {
        const arr: number[] = [];
        for (let i = 0; i < NUM_OPERATIONS; i++) {
          arr.unshift(i);
        }
      }),

      bench('Deque#unshift', () => {
        const deque = new Deque<number>();
        for (let i = 0; i < NUM_OPERATIONS; i++) {
          deque.unshift(i);
        }
      }),
    );
  });

  // ==========================================================
  // Suite 3: Removing elements from the front
  // ==========================================================
  test('shift: Remove from Front', async ({ bench }) => {
    await bench.compare(
      bench('Array#shift', () => {
        // Setup within the benchmark to be fair
        const arr: number[] = [];
        for (let i = 0; i < NUM_OPERATIONS; i++) arr.push(i);

        for (let i = 0; i < NUM_OPERATIONS; i++) {
          arr.shift();
        }
      }),

      bench('Deque#shift', () => {
        // Setup within the benchmark to be fair
        const deque = new Deque<number>();
        for (let i = 0; i < NUM_OPERATIONS; i++) deque.push(i);

        for (let i = 0; i < NUM_OPERATIONS; i++) {
          deque.shift();
        }
      }),
    );
  });

  // ==========================================================
  // Suite 4: Removing elements from the back
  // ==========================================================
  test('pop: Remove from Back', async ({ bench }) => {
    await bench.compare(
      bench('Array#pop', () => {
        const arr: number[] = [];
        for (let i = 0; i < NUM_OPERATIONS; i++) arr.push(i);

        for (let i = 0; i < NUM_OPERATIONS; i++) {
          arr.pop();
        }
      }),

      bench('Deque#pop', () => {
        const deque = new Deque<number>();
        for (let i = 0; i < NUM_OPERATIONS; i++) deque.push(i);

        for (let i = 0; i < NUM_OPERATIONS; i++) {
          deque.pop();
        }
      }),
    );
  });
});
