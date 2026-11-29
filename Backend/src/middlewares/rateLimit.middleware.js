const rateLimit = require("express-rate-limit")

// Limits AI calls per logged-in user, not per IP (shared wifi would share one limit)
const aiLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 60,
    keyGenerator: (req) => req.user.id,
    skip: (req) => req.method === "GET",
    message: { message: "AI request limit reached, try again later" }
})

module.exports = { aiLimiter }