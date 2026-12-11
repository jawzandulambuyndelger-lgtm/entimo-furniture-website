import 'server-only';
import { createHash } from 'node:crypto';
import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';

const local = new Map<string, { count: number; expires: number }>();
let limiter: Ratelimit | undefined;
export async function checkRateLimit(headers: Headers): Promise<boolean> {
  const ip = (
    headers.get('x-vercel-forwarded-for') ||
    headers.get('x-real-ip') ||
    headers.get('x-forwarded-for') ||
    'local'
  )
    .split(',')[0]
    .trim();
  const key = createHash('sha256').update(ip).digest('hex');
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    limiter ??= new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(5, '15 m'),
      prefix: 'entimo:inquiry',
      analytics: false,
    });
    return (await limiter.limit(key)).success;
  }
  const now = Date.now();
  // This fallback is for demo mode only. Live delivery requires shared storage.
  for (const [id, entry] of local) if (entry.expires <= now) local.delete(id);
  if (local.size > 2000) local.clear();
  const current = local.get(key);
  if (!current) {
    local.set(key, { count: 1, expires: now + 900_000 });
    return true;
  }
  current.count++;
  return current.count <= 5;
}
