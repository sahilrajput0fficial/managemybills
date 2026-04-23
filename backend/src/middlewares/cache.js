import redis from "../config/redis.js";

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
            const cachedData = await redis.get(key);

            if (cachedData) {
                console.log(`Cache Hit for key: ${key}`);
                return res.json(JSON.parse(cachedData));
            }

            // If not in cache, we need to "intercept" the res.json method
            // so we can store the result in Redis before it's sent to the user.
            console.log(`Cache Miss for key: ${key}`);
            
            const originalJson = res.json; //this is a function which we are overriding 
            res.json = (body) => { //we cannot do directly res.json(body) as for that this = undefined
                // Store in Redis (don't await to avoid blocking the response)
                if (res.statusCode === 200) {
                    redis.set(key, JSON.stringify(body), "EX", duration);
                }
                
                // Call the original res.json
                return originalJson.call(res, body);
            };

            next();
        } catch (error) {
            console.error("Cache middleware error:", error);
            next();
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
        const keys = await redis.keys(pattern);
        
        if (keys.length > 0) {
            await redis.del(...keys);
            console.log(`Cleared ${keys.length} keys for [${prefix}] (Company: ${companyId})`);
        }
    } catch (error) {
        console.error("Error clearing cache:", error);
    }
};
