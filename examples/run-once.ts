import { Redis } from 'ioredis';
import { createClaimOnce } from '../src/index.js';

const url = process.env.REDIS_URL ?? 'redis://127.0.0.1:6379';
const redis = new Redis(url);

try {
  const once = createClaimOnce({
    redis,
    namespace: 'claim-once-example',
    leaseMs: 5_000,
  });

  const key = `order:${Date.now()}`;
  let effectRuns = 0;

  const first = await once.runOnce(key, async ({ idempotencyKey, token }) => {
    effectRuns += 1;
    console.log(`running effect (attempt token=${token}, idempotencyKey=${idempotencyKey})`);
    return { status: 'charged', amountCents: 2500 };
  });

  const second = await once.runOnce(key, async () => {
    effectRuns += 1;
    return { status: 'charged', amountCents: 2500 };
  });

  console.log('first result:', first);
  console.log('second result (cached):', second);
  console.log('effect runs:', effectRuns);

  await once.forget(key);
} finally {
  await redis.quit();
}
