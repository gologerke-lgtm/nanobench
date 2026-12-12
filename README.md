# NanoBench v1.0.0

Zero-dependency Node.js statistical micro-benchmark runner and heap memory profiler.

## Features
- **JIT Warmup & Batched Sampling:** Eliminates cold-start V8 bias and measures `mean`, `p50`, `p95`, and `p99` nanosecond latency per operation.
- **Heap Delta Tracking:** Captures `process.memoryUsage().heapUsed` deltas across runs to flag allocation-heavy code paths.
- **Markdown Table Formatter:** Outputs clean comparison tables ready for GitHub READMEs and CI reports.

## Quick Start
    npm test
    npm run demo
