import axios from "axios"

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true
})

export const startMockInterview = async (reportId) => {
    const response = await api.post(`/api/agent/mock-interview/start/${reportId}`)
    return response.data
}

export const submitAnswer = async (sessionId, answer) => {
    const response = await api.post(`/api/agent/mock-interview/${sessionId}/answer`, { answer })
    return response.data
}

export const getMockInterviewSession = async (sessionId) => {
    const response = await api.get(`/api/agent/mock-interview/${sessionId}`)
    return response.data
}

export const buildResume = async (reportId) => {
    const response = await api.post(`/api/agent/resume/${reportId}`)
    return response.data
}

export const generateCoverLetter = async (reportId) => {
    const response = await api.post(`/api/agent/cover-letter/${reportId}`)
    return response.data
}

// EventSource can't send POST, so read the stream with fetch
export const submitAnswerStream = async (sessionId, answer, onEvent) => {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/api/agent/mock-interview/${sessionId}/answer/stream`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer })
    })

    if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || "Failed to submit.")
    }

    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ""

    while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })

        const chunks = buffer.split("\n\n")
        buffer = chunks.pop()

        for (const chunk of chunks) {
            const event = chunk.match(/^event: (.*)$/m)?.[1]
            const data = chunk.match(/^data: (.*)$/m)?.[1]
            if (event && data) onEvent(event, JSON.parse(data))
        }
    }
}

export const getProgressHistory = async () => {
    const response = await api.get("/api/agent/mock-interview/history")
    return response.data
}

export default api;