import { getAllInterviewReports, generateInterviewReport, getInterviewReportById, deleteInterviewReport } from "../services/interview.api"
import { useContext, useEffect, useState } from "react"
import { InterviewContext } from "../interview.context"
import { useParams } from "react-router"

export const useInterview = () => {
    const context = useContext(InterviewContext)

    // useParams is safe to call here but interviewId may be undefined on Home page
    let params = {}
    try {
        params = useParams()
    } catch {
        params = {}
    }
    const interviewId = params?.interviewId

    if (!context) throw new Error("useInterview must be used within an InterviewProvider")

    const { loading, setLoading, report, setReport, reports, setReports } = context
    const [loadError, setLoadError] = useState("")

const generateReport = async ({ jobDescription, selfDescription, resumeFile }) => {
    setLoading(true)
    try {
        const response = await generateInterviewReport({ jobDescription, selfDescription, resumeFile })
        setReport(response?.interviewReport || null)
        return response?.interviewReport || null
    } catch (error) {
        // Pass the server's message up so the page can show it
        throw new Error(error.response?.data?.message || "Could not create your plan. Please try again.")
    } finally {
        setLoading(false)
    }
}

const getReportById = async (id) => {
    setLoading(true)
    setLoadError("")
    let response = null
    try {
        response = await getInterviewReportById(id)
        setReport(response?.interviewReport || null)
    } catch (error) {
        console.log("Get Report By Id Error:", error.response?.data || error.message)
        setReport(null)
        setLoadError(error.response?.status === 404
            ? "This plan doesn't exist or was deleted."
            : "Could not load this plan. Please try again.")
    } finally {
        setLoading(false)
    }
    return response?.interviewReport || null
}

    const getReports = async () => {
        setLoading(true)
        let response = null
        try {
            response = await getAllInterviewReports()
            setReports(response?.interviewReports || [])
        } catch (error) {
            console.log("Get Reports Error:", error.response?.data || error.message)
        } finally {
            setLoading(false)
        }
        return response?.interviewReports || []
    }

    const deleteReport = async (id) => {
    await deleteInterviewReport(id)
    setReports(prev => prev.filter(r => r._id !== id))
}

    useEffect(() => {
        if (interviewId) {
            getReportById(interviewId)
        } else {
            getReports()
        }
    }, [interviewId])

return { loading, report, reports, loadError, generateReport, getReportById, getReports, deleteReport }}