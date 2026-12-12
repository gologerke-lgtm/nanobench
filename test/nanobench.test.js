const test = require('node:test');
const assert = require('node:assert/strict');
const { NanoBench } = require('../index');

test('NanoBench ranks faster functions higher and computes percentiles', () => {
  const bench = new NanoBench({ warmup: 2, samples: 10, batchSize: 1000 });
  bench.add('fast-math', () => 1 + 1);
  bench.add('json-roundtrip', () => JSON.parse(JSON.stringify({ a: 1, b: [2, 3] })));

  const results = bench.run();
  assert.equal(results.length, 2);
  assert.equal(results[0].name, 'fast-math');
  assert.ok(results[0].opsPerSec > results[1].opsPerSec);
  assert.ok(results[0].p95Ns >= results[0].p50Ns);
});
