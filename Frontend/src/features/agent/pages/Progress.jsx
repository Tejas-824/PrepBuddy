import React, { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts"
import { getProgressHistory } from "../services/agent.api"
import "./agent.css"

const ChartTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null
    const d = payload[0].payload
    return (
        <div className="progress-tooltip">
            <strong>{d.score}/100</strong>
            <span>{d.role}</span>
            <span>{d.date}</span>
        </div>
    )
}

const Progress = () => {
    const navigate = useNavigate()
    const [sessions, setSessions] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const load = async () => {
            try {
                const data = await getProgressHistory()
                setSessions(data.sessions)
            } catch (err) {
                setError(err.response?.data?.message || "Failed to load progress.")
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [])

    const chartData = sessions.map((s, i) => ({
        name: `#${i + 1}`,
        date: new Date(s.createdAt).toLocaleDateString(),
        score: s.summary?.overallScore ?? 0,
        role: s.interviewReport?.title || "Interview"
    }))

    const scores = chartData.map(d => d.score)
    const average = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0
    const best = scores.length ? Math.max(...scores) : 0
    const change = scores.length > 1 ? scores[scores.length - 1] - scores[0] : 0

    return (
        <div className="agent-page">
            <header className="agent-header">
                <div className="agent-header__inner">
                    <button onClick={() => navigate("/")} className="mock-back">← Home</button>
                    <div className="agent-header__title">
                        <span>My Progress</span>
                        <span className="agent-badge agent-badge--indigo">Dashboard</span>
                    </div>
                    <div style={{ width: 80 }} />
                </div>
            </header>

            <div className="agent-page__body">
                {loading && (
                    <div className="agent-loading">
                        <div className="agent-spinner" />
                        <p>Loading your progress...</p>
                    </div>
                )}

                {error && <div className="agent-error-box">{error}</div>}

                {!loading && !error && sessions.length === 0 && (
                    <div className="agent-empty">
                        <div className="agent-empty__icon">📈</div>
                        <h1>No completed interviews yet</h1>
                        <p>Finish a mock interview and your score trend will show up here.</p>
                        <button onClick={() => navigate("/")} className="agent-btn agent-btn--primary agent-btn--lg">
                            Start practicing
                        </button>
                    </div>
                )}

                {!loading && sessions.length > 0 && (
                    <div className="progress-wrap">
                        <div className="progress-stats">
                            <div className="progress-stat">
                                <span className="progress-stat__value">{sessions.length}</span>
                                <span className="progress-stat__label">Interviews</span>
                            </div>
                            <div className="progress-stat">
                                <span className="progress-stat__value">{average}</span>
                                <span className="progress-stat__label">Average score</span>
                            </div>
                            <div className="progress-stat">
                                <span className="progress-stat__value">{best}</span>
                                <span className="progress-stat__label">Best score</span>
                            </div>
                            <div className="progress-stat">
                                <span className={`progress-stat__value ${change >= 0 ? "progress-up" : "progress-down"}`}>
                                    {change >= 0 ? "+" : ""}{change}
                                </span>
                                <span className="progress-stat__label">Since first</span>
                            </div>
                        </div>

                        <div className="progress-card">
                            <h2>Score over time</h2>
                            <ResponsiveContainer width="100%" height={280}>
                                <LineChart data={chartData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#6b7280" }} />
                                    <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "#6b7280" }} />
                                    <Tooltip content={<ChartTooltip />} />
                                    <Line type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={3} dot={{ r: 4 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="progress-card">
                            <h2>History</h2>
                            <ul className="progress-list">
                                {[...chartData].reverse().map((d, i) => (
                                    <li key={i}>
                                        <div>
                                            <p className="progress-list__role">{d.role}</p>
                                            <p className="progress-list__date">{d.date}</p>
                                        </div>
                                        <span className={`match-score ${d.score >= 75 ? "score--high" : d.score >= 50 ? "score--mid" : "score--low"}`}>
                                            {d.score}/100
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Progress