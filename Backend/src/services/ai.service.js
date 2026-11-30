// services/ai.service.js

const { z } = require("zod")
const { zodToJsonSchema } = require("zod-to-json-schema")
const { cached, makeKey } = require("./cache.service")
const { generate } = require("./gemini.client")

const interviewReportSchema = z.object({
    matchScore: z.number(),
    technicalQuestions: z.array(
        z.object({
            question: z.string(),
            intention: z.string(),
            answer: z.string()
        })
    ),
    behavioralQuestions: z.array(
        z.object({
            question: z.string(),
            intention: z.string(),
            answer: z.string()
        })
    ),
    skillGaps: z.array(
        z.object({
            skill: z.string(),
            severity: z.enum(["low", "medium", "high"])
        })
    ),
    preparationPlan: z.array(
        z.object({
            day: z.number(),
            focus: z.string(),
            tasks: z.array(z.string())
        })
    ),
    title: z.string()
})

const generateReportFromAI = async ({ resume, selfDescription, jobDescription }) => {
    const prompt = `
Generate a detailed interview preparation report.

Resume: ${resume || "Not provided"}
Self Description: ${selfDescription || "Not provided"}
Job Description: ${jobDescription}
The preparationPlan must have exactly 7 days (day 1 to day 7), with 3 to 4 short tasks per day.
`

    const response = await generate({
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: zodToJsonSchema(interviewReportSchema)
        }
    })

    const text =
        typeof response?.text === "function"
            ? response.text()
            : response?.text

    if (!text) throw new Error("AI did not return interview report.")

    const data = JSON.parse(text)
// Mongoose rejects scores outside 0-100, so clamp the AI value
data.matchScore = Math.min(100, Math.max(0, Math.round(Number(data.matchScore) || 0)))
return data
}

// Same input within 24h returns the cached report (saves free quota)
const generateInterviewReport = (input) =>
    cached(makeKey("report", input), 60 * 60 * 24, () => generateReportFromAI(input))

module.exports = {
    generateInterviewReport
}