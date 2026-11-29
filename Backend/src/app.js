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

app.get("/", (req, res) => {
    res.status(200).send("Backend is running successfully")
})

const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")
const agentRouter = require("./routes/agent.routes")

app.use("/api", apiLimiter)
app.use("/api/auth", authLimiter, authRouter)
app.use("/api/interview", interviewRouter)
app.use("/api/agent", agentRouter)

// Clean JSON errors for upload problems and anything unexpected
app.use((err, req, res, next) => {
    if (res.headersSent) return next(err)
    if (err.code === "LIMIT_FILE_SIZE") return res.status(400).json({ message: "File is too large. Maximum size is 3MB." })
    if (err.message === "Only PDF files are allowed.") return res.status(400).json({ message: err.message })
    if (err.type === "entity.too.large") return res.status(413).json({ message: "Request is too large." })
    if (err.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid request body." })
    console.error("UNHANDLED ERROR:", err)
    return res.status(500).json({ message: "Internal server error" })
})

module.exports = app