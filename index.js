const { performance } = require('perf_hooks');

function summarize(durationsMs, batchSize, heapDeltaBytes) {
  const sorted = [...durationsMs].sort((a, b) => a - b);
  const totalMs = sorted.reduce((acc, v) => acc + v, 0);
  const totalOps = sorted.length * batchSize;
  const meanMs = totalMs / sorted.length;
  const pick = (q) => sorted[Math.min(sorted.length - 1, Math.floor(q * (sorted.length - 1)))];

  return {
    samples: sorted.length,
    totalOps,
    opsPerSec: Math.round(totalOps / (totalMs / 1000)),
    meanNs: Math.round((meanMs * 1_000_000) / batchSize),
    p50Ns: Math.round((pick(0.5) * 1_000_000) / batchSize),
    p95Ns: Math.round((pick(0.95) * 1_000_000) / batchSize),
    p99Ns: Math.round((pick(0.99) * 1_000_000) / batchSize),
    heapDeltaKb: Number((heapDeltaBytes / 1024).toFixed(2))
  };
}

class NanoBench {
  constructor({ warmup = 5, samples = 30, batchSize = 5_000 } = {}) {
    this.warmup = warmup;
    this.samples = samples;
    this.batchSize = batchSize;
    this.suites = [];
  }

  add(name, fn) {
    this.suites.push({ name, fn });
    return this;
  }

  run() {
    const results = [];
    for (const { name, fn } of this.suites) {
      for (let w = 0; w < this.warmup; w++) {
        for (let i = 0; i < this.batchSize; i++) fn();
      }

      const heapBefore = process.memoryUsage().heapUsed;
      const durations = [];
      for (let s = 0; s < this.samples; s++) {
        const t0 = performance.now();
        for (let i = 0; i < this.batchSize; i++) fn();
        durations.push(performance.now() - t0);
      }
      const heapAfter = process.memoryUsage().heapUsed;

      results.push({ name, ...summarize(durations, this.batchSize, heapAfter - heapBefore) });
    }
    return results.sort((a, b) => b.opsPerSec - a.opsPerSec);
  }

  static formatTable(results) {
    const lines = ['Name | Ops/sec | Mean (ns) | p95 (ns) | Heap Delta (KB)', '--- | --- | --- | --- | ---'];
    for (const r of results) {
      lines.push(`${r.name} | ${r.opsPerSec.toLocaleString()} | ${r.meanNs} | ${r.p95Ns} | ${r.heapDeltaKb}`);
    }
    return lines.join('\n');
  }
}

module.exports = { NanoBench, summarize };
