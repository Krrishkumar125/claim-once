import { createClient } from 'redis';
import { createClaimOnce } from '../src/index.js';

const url = process.env.REDIS_URL ?? 'redis://127.0.0.1:6379';
const client = createClient({ url });
await client.connect();

try {
  const once = createClaimOnce({
    redis: client,
    namespace: 'claim-once-example',
    leaseMs: 5_000,
  });

  const key = `node-redis-order:${Date.now()}`;
  let effectRuns = 0;

  const first = await once.runOnce(key, async ({ token }) => {
    effectRuns += 1;
    return { ok: true, token };
  });

  const second = await once.runOnce(key, async ({ token }) => {
    effectRuns += 1;
    return { ok: true, token };
  });

  console.log('first:', first);
  console.log('second (cached):', second);
  console.log('effect runs:', effectRuns);

  await once.forget(key);
} finally {
  await client.quit();
}
