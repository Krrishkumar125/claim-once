# Changelog

## 0.3.0 (2026-12-24)

- Added `node-redis` (v4/v5) client support alongside `ioredis`, exporting `IoRedisLike` and `NodeRedisLike` types and marking `ioredis` and `redis` as optional peer dependencies (#2).
- Added runnable examples under `examples/` (`run-once.ts`, `node-redis.ts`, `bullmq-worker.ts`) with `examples/README.md` (#3).
- Updated `bullmq` devDependency to v6 to clear transitive `cron-parser` and `semver` dev advisories, and updated README peer dependency wording.

## 0.2.0 (2026-11-26)

- `claim-once-lab --check` exits 1 if claim-once ran any effect twice or lost one, so the lab works as a CI gate. `labProblems(rows)` is exported from `claim-once/lab` for the same check in code.
- CI runs the full lab (20 operations, 8 runners) with `--check` on Node 20, 22 and 24 and writes the table to the job summary.
- README: how to pass the fencing token to your own database so a paused worker cannot overwrite a newer result, and a comparison with idemfence, Redis locks and BullMQ `jobId`. A Postgres store is not part of this release.

## 0.1.0

- First release: Redis Lua claim state machine (pending, done, failed, in_doubt, free) with leases, heartbeats and fencing tokens.
- `runOnce`, manual `reserve` / `begin` / `complete`, `inspect`, `resolve` and a `reconcile` hook.
- `onceProcessor` for BullMQ and `onceTool` for tool calls.
- `claim-once-lab` crash lab with real child processes and SIGKILL.
