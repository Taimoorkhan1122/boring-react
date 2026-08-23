import test from 'node:test';
import assert from 'node:assert/strict';
import { getSystemConcurrencyLimit, asyncPool } from '../evals/runners/run-agent.mjs';

test('concurrency: auto mode calculates sensible limits across memory sizes', () => {
  // 8 cores, 8GB total RAM (like a modern MacBook Air/Pro)
  const mock8GbMac = {
    cpus: () => new Array(8).fill({}),
    totalmem: () => 8 * 1024 * 1024 * 1024,
    freemem: () => 120 * 1024 * 1024 // macOS reports low unallocated memory
  };
  assert.equal(getSystemConcurrencyLimit('auto', mock8GbMac), 4);
  assert.equal(getSystemConcurrencyLimit(4, mock8GbMac), 4);
  assert.equal(getSystemConcurrencyLimit(2, mock8GbMac), 2);
  assert.equal(getSystemConcurrencyLimit(1, mock8GbMac), 1);
  assert.equal(getSystemConcurrencyLimit(6, mock8GbMac), 6);
  assert.equal(getSystemConcurrencyLimit(10, mock8GbMac), 6); // Clamped to hardware capacity

  // 16 cores, 32GB RAM (high-end workstation)
  const mock32GbWorkstation = {
    cpus: () => new Array(16).fill({}),
    totalmem: () => 32 * 1024 * 1024 * 1024,
    freemem: () => 2048 * 1024 * 1024
  };
  assert.equal(getSystemConcurrencyLimit('auto', mock32GbWorkstation), 4);
  assert.equal(getSystemConcurrencyLimit(8, mock32GbWorkstation), 8);
  assert.equal(getSystemConcurrencyLimit(4, mock32GbWorkstation), 4);

  // 2 cores, 2GB RAM (budget / CI container)
  const mock2GbContainer = {
    cpus: () => new Array(2).fill({}),
    totalmem: () => 2 * 1024 * 1024 * 1024,
    freemem: () => 300 * 1024 * 1024
  };
  assert.equal(getSystemConcurrencyLimit('auto', mock2GbContainer), 1);
  assert.equal(getSystemConcurrencyLimit(4, mock2GbContainer), 2); // Clamped to hardware capacity
  assert.equal(getSystemConcurrencyLimit(1, mock2GbContainer), 1);
});

test('asyncPool executes tasks with bounded concurrency', async () => {
  let activeWorkers = 0;
  let maxObservedConcurrency = 0;
  const items = [1, 2, 3, 4, 5, 6, 7, 8];

  const results = await asyncPool(3, items, async (item) => {
    activeWorkers++;
    if (activeWorkers > maxObservedConcurrency) {
      maxObservedConcurrency = activeWorkers;
    }
    // Simulate async work
    await new Promise((resolve) => setTimeout(resolve, 20));
    activeWorkers--;
    return item * 10;
  }, () => 3);

  assert.deepEqual(results, [10, 20, 30, 40, 50, 60, 70, 80]);
  assert.ok(maxObservedConcurrency <= 3, `Max concurrency (${maxObservedConcurrency}) should not exceed limit (3)`);
  assert.ok(maxObservedConcurrency >= 2, `Max concurrency (${maxObservedConcurrency}) should run parallel tasks`);
});
