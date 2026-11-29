const express = require("express")
const { authUser } = require("../middlewares/auth.middleware")
const interviewController = require("../controllers/interview.controller")
const upload = require("../middlewares/file.middleware")
const { validateIdParam } = require("../middlewares/objectId.middleware")
const { aiLimiter } = require("../middlewares/rateLimit.middleware")

const interviewRouter = express.Router()

interviewRouter.param("interviewId", validateIdParam)

interviewRouter.post(
    "/",
    authUser,
    aiLimiter,
    upload.single("resume"),
    interviewController.generateInterviewReportController
)

interviewRouter.get(
    "/report/:interviewId",
    authUser,
    interviewController.getInterviewReportByIdController
)

interviewRouter.get(
    "/",
    authUser,
    interviewController.getAllInterviewReportsController
)

interviewRouter.delete(
    "/report/:interviewId",
    authUser,
    interviewController.deleteInterviewReportController
)

module.exports = interviewRouter