const { NanoBench } = require('./index');

const map = new Map([['user:42', { role: 'admin' }]]);
const obj = { 'user:42': { role: 'admin' } };

const results = new NanoBench({ warmup: 5, samples: 40, batchSize: 25_000 })
  .add('Map.get()', () => map.get('user:42'))
  .add('Object[key]', () => obj['user:42'])
  .run();

console.log(NanoBench.formatTable(results));
