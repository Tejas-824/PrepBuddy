const { Redis } = require("@upstash/redis")
const crypto = require("crypto")

// If env vars are missing, caching is skipped and the app still works
const redis = process.env.UPSTASH_REDIS_REST_URL
    ? new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN
    })
    : null

// Same input always gives the same key
const makeKey = (prefix, data) =>
    `${prefix}:${crypto.createHash("sha256").update(JSON.stringify(data)).digest("hex")}`

// Returns the cached value, or runs fn() and stores the result
async function cached(key, ttlSeconds, fn) {
    if (!redis) return fn()

    try {
        const hit = await redis.get(key)
        if (hit) return hit
    } catch (err) {
        console.error("Cache read failed:", err.message)
    }

    const value = await fn()

    try {
        await redis.set(key, value, { ex: ttlSeconds })
    } catch (err) {
        console.error("Cache write failed:", err.message)
    }
    return value
}

module.exports = { cached, makeKey }