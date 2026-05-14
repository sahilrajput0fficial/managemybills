import redis from "../config/redis.js";

// Utility: race a promise against a timeout deadline.
// Resolves `null` on timeout so the cache simply misses and falls through.
const withTimeout = (promise, ms) =>
    Promise.race([
        promise,
        new Promise((resolve) => setTimeout(() => resolve(null), ms)),
    ]);

/**
 * Middleware to cache API responses in Redis.
 * @param {number} duration - Cache duration in seconds (default: 300s / 5m)
 */
export const cacheMiddleware = (duration = 300) => {
    return async (req, res, next) => {
        // Only cache GET requests
        if (req.method !== "GET") {
            return next();
        }

        // Use verified companyId from companyAuthMiddleware or fallback to header
        const companyId = req.currentCompanyId || req.headers["x-company-id"];
        const userId = req.user?.id;

        // Generate a unique key based on URL (including query string), companyId, and userId
        const key = `cache:${req.originalUrl}:${companyId || 'public'}:${userId || 'anon'}`;

        try {
            // Race against a 1.5 s deadline — if Redis is offline/slow the
            // promise either rejects (enableOfflineQueue: false) or we get null
            // from the timeout, both handled as a cache MISS.
            const cachedData = await withTimeout(redis.get(key), 1500);

            if (cachedData) {
                console.log(`[Cache] HIT: ${key}`);
                return res.json(JSON.parse(cachedData));
            }

            console.log(`[Cache] MISS: ${key}`);

            const originalJson = res.json;
            res.json = function (body) {
                // Store in Redis (fire and forget, but handle errors to prevent unhandled rejections)
                if (res.statusCode === 200) {
                    redis.set(key, JSON.stringify(body), "EX", duration)
                        .catch(err => console.error(`[Cache] Failed to SET key ${key}:`, err.message));
                }

                return originalJson.call(this, body);
            };

            next();
        } catch (error) {
            // Covers the case where Redis throws synchronously (offline queue disabled)
            console.warn(`[Cache] Fallback triggered (Redis unavailable):`, error.message);
            next(); // Gracefully fallback to the controller
        }
    };
};

/**
 * Utility to clear cache keys.
 * @param {string} prefix - The feature or URL prefix (e.g., "invoices" or "/api/v1/subscription/usage")
 * @param {string} companyId - The company ID to clear cache for
 */
export const clearCache = async (prefix, companyId) => {
    try {
        // This will find any key that STARTS with the prefix and contains the companyId
        // e.g., "cache:*invoices*:123:*"
        const pattern = `cache:*${prefix}*:${companyId}:*`;
        const keys = await withTimeout(redis.keys(pattern), 1500);

        if (keys && keys.length > 0) {
            await redis.del(...keys);
            console.log(`[Cache] Cleared ${keys.length} keys for [${prefix}] (Company: ${companyId})`);
        }
    } catch (error) {
        console.error("[Cache] Error clearing cache:", error.message);
    }
};
