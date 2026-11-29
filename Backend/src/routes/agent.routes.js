const express = require("express")
const { authUser } = require("../middlewares/auth.middleware")
const { aiLimiter } = require("../middlewares/rateLimit.middleware")
const validate = require("../middlewares/validate.middleware")
const { answerSchema } = require("../validators/agent.validator")
const { validateIdParam } = require("../middlewares/objectId.middleware")
const {
    startMockInterviewController,
    submitAnswerController,
    getMockInterviewSessionController,
    getSessionsByReportController,
    buildResumeController,
    generateCoverLetterController,
    submitAnswerStreamController,
    getProgressHistoryController
} = require("../controllers/agent.controller")

const agentRouter = express.Router()

agentRouter.param("reportId", validateIdParam)
agentRouter.param("sessionId", validateIdParam)

// Every agent route needs a logged-in user, and AI calls are limited per user
agentRouter.use(authUser, aiLimiter)

// Mock Interview
agentRouter.post("/mock-interview/start/:reportId", startMockInterviewController)
agentRouter.post("/mock-interview/:sessionId/answer", validate(answerSchema), submitAnswerController)
agentRouter.post("/mock-interview/:sessionId/answer/stream", validate(answerSchema), submitAnswerStreamController)
agentRouter.get("/mock-interview/history", getProgressHistoryController)
agentRouter.get("/mock-interview/:sessionId", getMockInterviewSessionController)
agentRouter.get("/mock-interview/report/:reportId/sessions", getSessionsByReportController)

// Resume Builder
agentRouter.post("/resume/:reportId", buildResumeController)

// Cover Letter
agentRouter.post("/cover-letter/:reportId", generateCoverLetterController)

module.exports = agentRouter