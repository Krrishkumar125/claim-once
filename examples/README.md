# Examples

Runnable examples that connect to local Redis via `REDIS_URL` (default `redis://127.0.0.1:6379`). Every example uses synthetic keys under the `claim-once-example` prefix and deletes its keys before exiting.

## Run with ioredis

```bash
REDIS_URL=redis://127.0.0.1:6379 npx tsx examples/run-once.ts
```

Expected output:

```text
running effect (attempt token=1, idempotencyKey=claim-once-example:order:...)
first result: { status: 'charged', amountCents: 2500 }
second result (cached): { status: 'charged', amountCents: 2500 }
effect runs: 1
```

## Run with node-redis

```bash
REDIS_URL=redis://127.0.0.1:6379 npx tsx examples/node-redis.ts
```

Expected output:

```text
first: { ok: true, token: 1 }
second (cached): { ok: true, token: 1 }
effect runs: 1
```

## Run with BullMQ `onceProcessor`

```bash
REDIS_URL=redis://127.0.0.1:6379 npx tsx examples/bullmq-worker.ts
```

Expected output:

```text
first job result: { orderId: 'ord-42', amountCents: 1900, idempotencyKey: 'claim-once-example-...:claims:order:ord-42', charges: 1 }
duplicate job result: { orderId: 'ord-42', amountCents: 1900, idempotencyKey: 'claim-once-example-...:claims:order:ord-42', charges: 1 }
total charges executed: 1
```
