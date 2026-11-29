const { GoogleGenAI } = require("@google/genai")

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_GENAI_API_KEY })

// Model lives in .env so a deprecation never needs a code change
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite"
const TIMEOUT_MS = 30000
const MAX_RETRIES = 2

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// Retry only on rate limit / overload so we don't waste the free quota
async function generate(params) {
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        try {
            return await ai.models.generateContent({
                model: MODEL,
                ...params,
                config: { ...params.config, httpOptions: { timeout: TIMEOUT_MS } }
            })
        } catch (err) {
            const retryable = [429, 500, 503].includes(err.status)
            if (!retryable || attempt === MAX_RETRIES) throw err
            await sleep(1000 * 2 ** attempt)
        }
    }
}

module.exports = { generate }