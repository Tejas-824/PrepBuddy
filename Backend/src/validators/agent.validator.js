const { z } = require("zod")

const answerSchema = z.object({
    answer: z.string().trim().min(15, "Please write a real answer (at least 15 characters).").max(2000, "Answer is too long. Keep it under 2000 characters.")
})

module.exports = { answerSchema }