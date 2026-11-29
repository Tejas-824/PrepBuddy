const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")
const helmet = require("helmet")
const rateLimit = require("express-rate-limit")

const app = express()

// Needed on Render so rate limiting sees the real client IP
app.set("trust proxy", 1)

app.use(helmet())
app.use(express.json({ limit: "100kb" }))
app.use(cookieParser())

app.use(cors({
    origin: [
        "http://localhost:5173",
        process.env.CLIENT_URL
    ],
    credentials: true
}))

// General limit for every API route
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false
})

// Strict limit on auth to block brute force
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: { success: false, message: "Too many attempts, try again later" }
})

// Tight limit on AI routes to protect your free Gemini quota
const aiLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 30,
    message: { message: "AI request limit reached, try again later" }
})

app.get("/", (req, res) => {
    res.status(200).send("Backend is running successfully")
})

const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")
const agentRouter = require("./routes/agent.routes")

app.use("/api", apiLimiter)
app.use("/api/auth", authLimiter, authRouter)
app.use("/api/interview", interviewRouter)
app.use("/api/agent", aiLimiter, agentRouter)

module.exports = app