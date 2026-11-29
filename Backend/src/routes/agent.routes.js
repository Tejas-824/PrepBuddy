const express = require("express")
const { authUser } = require("../middlewares/auth.middleware")
const { startMockInterviewController, submitAnswerController, getMockInterviewSessionController, getSessionsByReportController, buildResumeController, generateCoverLetterController, submitAnswerStreamController, getProgressHistoryController,} = require("../controllers/agent.controller")
const { validateIdParam } = require("../middlewares/objectId.middleware")

const agentRouter = express.Router()

agentRouter.param("reportId", validateIdParam)
agentRouter.param("sessionId", validateIdParam)

// Mock Interview
agentRouter.post("/mock-interview/start/:reportId", authUser, startMockInterviewController)
agentRouter.post("/mock-interview/:sessionId/answer", authUser, submitAnswerController)
agentRouter.post("/mock-interview/:sessionId/answer/stream", authUser, submitAnswerStreamController)
agentRouter.get("/mock-interview/history", authUser, getProgressHistoryController)
agentRouter.get("/mock-interview/:sessionId", authUser, getMockInterviewSessionController)
agentRouter.get("/mock-interview/report/:reportId/sessions", authUser, getSessionsByReportController)

// Resume Builder
agentRouter.post("/resume/:reportId", authUser, buildResumeController)

// Cover Letter
agentRouter.post("/cover-letter/:reportId", authUser, generateCoverLetterController)

module.exports = agentRouter