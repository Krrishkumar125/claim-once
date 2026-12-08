# Contributing

Thanks for helping build claim-once. This guide covers setup, tests, and the parts of the codebase that must stay in sync.

## Setup

The package runs on Node.js 18 or newer. To develop and run the checks below, use Node.js 20, 22 or 24 (the versions used by CI) and a Redis server.

```bash
git clone https://github.com/Krrishkumar125/claim-once.git
cd claim-once
npm ci
redis-server &          # or use an existing Redis
REDIS_URL=redis://127.0.0.1:6379 npm test
```

## Checks before a pull request

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```

Tests expect Redis at `REDIS_URL` (see `.github/workflows/ci.yml` and `test/`). CI also runs the crash lab.

## The crash lab

The crash lab hammers the library with concurrent runners and checks that no effect is duplicated or lost. It runs against the built output:

```bash
npm run build
node dist/lab/cli.js --ops 10 --runners 4
```

The published package also ships the `claim-once-lab` command (`npx claim-once-lab`).

## Where things live

- `src/claim-once.ts` - the public API: `createClaimOnce`, `runOnce`, state transitions.
- `src/scripts.ts` - the Lua scripts Redis executes (the atomic core).
- `src/helpers.ts` - shared helpers around the Lua calls.
- `src/lab/` - the crash lab used by CI.

**Keep `src/scripts.ts` (Lua) and the JavaScript wrapper in sync.** Every state change happens inside one Lua script so Redis executes it atomically; if you change a script, its wrapper and tests must change with it.

## Style

Plain TypeScript, no extra dependencies without discussion. ASCII only; no typographic dashes.

## Pull requests

- Link the issue you fix (`Closes #N`) and say what you verified.
- CI runs lint, typecheck, tests on Node 20/22/24, and the crash lab.
