import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

function hasUpstashConfig() {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL &&
      process.env.UPSTASH_REDIS_REST_TOKEN,
  );
}

let redis: Redis | undefined;
let creditPaymentLimiter: Ratelimit | undefined;

/** Returns the shared Upstash client, or null when local credentials are absent. */
export function getRedis() {
  if (!hasUpstashConfig()) {
    return null;
  }

  redis ??= Redis.fromEnv();
  return redis;
}

/** Limits credit-payment submissions by caller identity. */
export function getCreditPaymentLimiter() {
  if (!hasUpstashConfig()) {
    return null;
  }

  creditPaymentLimiter ??= new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(5, "1 m"),
    analytics: true,
    prefix: "dream-crew-bookings:credit-payment",
  });

  return creditPaymentLimiter;
}
