const { z } = require("zod")

const answerSchema = z.object({
    answer: z.string().trim().min(1, "Answer is required.").max(2000, "Answer is too long. Keep it under 2000 characters.")
})

module.exports = { answerSchema }