/**
 * Solução 01 — Endpoint de saúde
 */
import assert from 'node:assert/strict';
import os from 'node:os';

const toMb = (bytes) => Math.round((bytes / 1024 / 1024) * 10) / 10;

export function getHealth({ maxHeapMb = 512 } = {}) {
  const { rss, heapUsed } = process.memoryUsage();
  const heapUsedMb = toMb(heapUsed);
  return {
    status: heapUsedMb < maxHeapMb ? 'ok' : 'degraded',
    uptimeSeconds: Math.floor(process.uptime()),
    memory: { rssMb: toMb(rss), heapUsedMb },
    load: Math.round(os.loadavg()[0] * 100) / 100,
    cpus: os.availableParallelism(),
  };
}

const h = getHealth();
assert.equal(h.status, 'ok');
assert.equal(Number.isInteger(h.uptimeSeconds), true);
assert.equal(typeof h.memory.rssMb, 'number');
assert.equal(Math.round(h.memory.heapUsedMb * 10), h.memory.heapUsedMb * 10);
assert.equal(typeof h.load, 'number');
assert.equal(h.cpus, os.availableParallelism());
assert.equal(getHealth({ maxHeapMb: 0.001 }).status, 'degraded');
const serialized = JSON.stringify(h);
assert.ok(!serialized.includes(os.hostname()) && !serialized.includes(os.homedir()));
console.log('✔ solução 01', h);
