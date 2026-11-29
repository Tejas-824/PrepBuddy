const pdfParse = require("pdf-parse")
const aiService = require("../services/ai.service")
const interviewReportModel = require("../models/interviewReport.model")
const mongoose = require("mongoose")
const MockInterviewModel = require("../models/mockInterview.model")

async function generateInterviewReportController(req, res) {
    try {
        const { selfDescription = "", jobDescription = "" } = req.body
        let resumeText = ""

        if (!jobDescription.trim()) {
            return res.status(400).json({ message: "Job description is required." })
        }

        if (!req.file && !selfDescription.trim()) {
            return res.status(400).json({ message: "Either a Resume or a Self Description is required." })
        }

        if (req.file) {
            if (!req.file.buffer) {
                return res.status(400).json({ message: "Uploaded file buffer not found." })
            }
            if (
                req.file.mimetype !== "application/pdf" &&
                !req.file.originalname.toLowerCase().endsWith(".pdf")
            ) {
                return res.status(400).json({ message: "Only PDF files are allowed." })
            }

            try {
                const parsedPdf = await pdfParse(req.file.buffer)
                resumeText = parsedPdf?.text?.trim() || ""
            } catch {
                return res.status(400).json({ message: "Could not read this PDF. Try another file." })
            }
        }

        // Cap sizes so a huge input can't burn the free AI quota
        const cleanResume = resumeText.slice(0, 15000)
        const cleanSelf = selfDescription.trim().slice(0, 2000)
        const cleanJob = jobDescription.trim().slice(0, 5000)

        // Guard: never ask the AI to invent a plan from an empty or image-only PDF
        if (`${cleanResume} ${cleanSelf}`.trim().length < 100) {
            return res.status(400).json({
                message: "We couldn't read enough text from your resume. Upload a text-based PDF or write a longer self-description."
            })
        }

        const interViewReportByAi = await aiService.generateInterviewReport({
            resume: cleanResume,
            selfDescription: cleanSelf,
            jobDescription: cleanJob
        })

        const interviewReport = await interviewReportModel.create({
            user: req.user.id,
            resume: cleanResume,
            selfDescription: cleanSelf,
            jobDescription: cleanJob,
            ...interViewReportByAi
        })

        return res.status(201).json({
            message: "Interview report generated successfully.",
            interviewReport
        })
    } catch (error) {
        console.log("INTERVIEW ERROR:", error)
        return res.status(error.status || 500).json({ message: error.message || "Internal server error" })
    }
}

async function getInterviewReportByIdController(req, res) {
    try {
        const { interviewId } = req.params
        const interviewReport = await interviewReportModel.findOne({
            _id: interviewId,
            user: req.user.id
        })

        if (!interviewReport) {
            return res.status(404).json({ message: "Interview report not found." })
        }

        return res.status(200).json({
            message: "Interview report fetched successfully.",
            interviewReport
        })
    } catch (error) {
        console.log("GET REPORT ERROR:", error)
        return res.status(500).json({ message: error.message || "Internal server error" })
    }
}

async function getAllInterviewReportsController(req, res) {
    try {
        const interviewReports = await interviewReportModel
            .find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .select(
                "-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan"
            )

        return res.status(200).json({
            message: "Interview reports fetched successfully.",
            interviewReports
        })
    } catch (error) {
        console.log("GET ALL REPORTS ERROR:", error)
        return res.status(500).json({ message: error.message || "Internal server error" })
    }
}

// Deletes a plan and every mock interview session linked to it
async function deleteInterviewReportController(req, res) {
    try {
        const { interviewId } = req.params
        if (!mongoose.isValidObjectId(interviewId)) {
            return res.status(404).json({ message: "Interview report not found." })
        }

        // user check makes sure people can only delete their own data
        const report = await interviewReportModel.findOneAndDelete({ _id: interviewId, user: req.user.id })
        if (!report) return res.status(404).json({ message: "Interview report not found." })

        await MockInterviewModel.deleteMany({ interviewReport: interviewId, user: req.user.id })

        return res.status(200).json({ message: "Interview plan deleted." })
    } catch (error) {
        console.log("DELETE REPORT ERROR:", error)
        return res.status(500).json({ message: error.message || "Internal server error" })
    }
}

module.exports = {
    generateInterviewReportController, 
    getInterviewReportByIdController,
    getAllInterviewReportsController,
    deleteInterviewReportController
}