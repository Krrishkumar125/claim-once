import { Queue, QueueEvents, Worker } from 'bullmq';
import { Redis } from 'ioredis';
import { createClaimOnce, onceProcessor } from '../src/index.js';

const url = process.env.REDIS_URL ?? 'redis://127.0.0.1:6379';
const prefix = `claim-once-example-${Date.now()}`;
const claimRedis = new Redis(url);
const queueConn = new Redis(url, { maxRetriesPerRequest: null });
const workerConn = new Redis(url, { maxRetriesPerRequest: null });
const eventsConn = new Redis(url, { maxRetriesPerRequest: null });

const once = createClaimOnce({
  redis: claimRedis,
  namespace: `${prefix}:claims`,
  leaseMs: 5_000,
});

const queueName = 'example-billing';
const queue = new Queue(queueName, { connection: queueConn, prefix });
const events = new QueueEvents(queueName, { connection: eventsConn, prefix });

let charges = 0;
const processCharge = onceProcessor(
  once,
  async (job: { id?: string; name: string; queueName: string; data: { orderId: string; amountCents: number } }, ctx) => {
    charges += 1;
    return {
      orderId: job.data.orderId,
      amountCents: job.data.amountCents,
      idempotencyKey: ctx.idempotencyKey,
      charges,
    };
  },
  { key: (job) => `order:${job.data.orderId}` },
);

const worker = new Worker(queueName, processCharge, { connection: workerConn, prefix });

try {
  await Promise.all([queue.waitUntilReady(), events.waitUntilReady(), worker.waitUntilReady()]);

  const job1 = await queue.add('charge', { orderId: 'ord-42', amountCents: 1900 });
  const res1 = await job1.waitUntilFinished(events, 10_000);

  // Even a second job with a new BullMQ id reuses the same business key (order:ord-42).
  const job2 = await queue.add('charge', { orderId: 'ord-42', amountCents: 1900 });
  const res2 = await job2.waitUntilFinished(events, 10_000);

  console.log('first job result:', res1);
  console.log('duplicate job result:', res2);
  console.log('total charges executed:', charges);

  await once.forget('order:ord-42');
} finally {
  await worker.close();
  await queue.obliterate({ force: true });
  await Promise.all([queue.close(), events.close()]);
  await Promise.all([claimRedis.quit(), queueConn.quit(), workerConn.quit(), eventsConn.quit()]);
}
