const required = ["MONGO_URI", "JWT_SECRET", "GOOGLE_GENAI_API_KEY"]

// Fail fast with a clear message instead of a confusing crash later
function checkEnv() {
    const missing = required.filter((key) => !process.env[key])
    if (missing.length > 0) {
        console.error(`Missing required environment variables: ${missing.join(", ")}`)
        process.exit(1)
    }
}

module.exports = checkEnv