import Redis from "ioredis";

const redisUrl = process.env.REDIS_URL || process.env.STORAGE_REDIS_URL || "redis://localhost:6379";

const redis = new Redis(redisUrl, {
    enableOfflineQueue: false,
    commandTimeout: 2000,

    // Timeout (ms) for establishing the initial TCP connection.
    connectTimeout: 3000,

    // ─── Retry settings ───────────────────────────────────────────────────
    maxRetriesPerRequest: 1,          // don't hammer a broken Redis
    retryStrategy(times) {
        if (times > 10) return null;  // stop retrying after 10 attempts
        return Math.min(times * 100, 3000);
    },
});

redis.on("connect", () => {
    console.log("[Redis] Connected successfully");
});

redis.on("error", (err) => {
    // Log once and move on — controllers continue via the cache fallback
    console.error("[Redis] Connection error:", err.message);
});

redis.on("ready", () => {
    console.log("[Redis] Ready to accept commands");
});

export default redis;
