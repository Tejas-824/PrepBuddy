import React, { useState, useRef } from 'react'
import "../style/home.scss"
import { useInterview } from '../hooks/useInterview.js'
import { useAuth } from '../../auth/hooks/useAuth'
import { useNavigate } from 'react-router'

const MAX_FILE_SIZE = 3 * 1024 * 1024
const MIN_SELF_LENGTH = 100
const MAX_SELF_LENGTH = 2000

const Home = () => {
    const { loading, generateReport, reports, deleteReport } = useInterview()
    const { handleLogout } = useAuth()
    const [jobDescription, setJobDescription] = useState("")
    const [selfDescription, setSelfDescription] = useState("")
    const [resumeFile, setResumeFile] = useState(null)
    const [dragging, setDragging] = useState(false)
    const [generating, setGenerating] = useState(false)
    const [error, setError] = useState("")
    const fileInputRef = useRef(null)
    const navigate = useNavigate()

    const onLogout = async () => {
        await handleLogout()
        navigate("/login")
    }

    // One place to validate files from both click-upload and drag-drop
    const handleFile = (file) => {
        if (!file) return
        if (file.type !== "application/pdf") { setError("Only PDF files are allowed."); return }
        if (file.size > MAX_FILE_SIZE) { setError("File is too large. Maximum size is 3MB."); return }
        setError("")
        setResumeFile(file)
    }

    const handleFileChange = (e) => {
        handleFile(e.target.files?.[0])
        e.target.value = ""
    }

    const handleDrop = (e) => {
        e.preventDefault()
        setDragging(false)
        handleFile(e.dataTransfer.files?.[0])
    }

    const handleDragOver = (e) => { e.preventDefault(); setDragging(true) }

    const handleDelete = async (e, id) => {
    e.stopPropagation() // don't open the plan when clicking delete
    if (!window.confirm("Delete this plan and its mock interviews? This cannot be undone.")) return
    try {
        await deleteReport(id)
    } catch {
        setError("Could not delete the plan. Please try again.")
    }
}

    const handleGenerateReport = async () => {
        setError("")
        if (!jobDescription.trim()) { setError("Please paste the job description."); return }
        if (!resumeFile && selfDescription.trim().length < MIN_SELF_LENGTH) {
    setError(`Please write at least ${MIN_SELF_LENGTH} characters about yourself, or upload your resume.`)
    return
}

setGenerating(true)
try {
    const data = await generateReport({ jobDescription, selfDescription, resumeFile })
    if (data?._id) navigate(`/interview/${data._id}`)
    else setError("Could not create your plan. Please try again in a moment.")
} catch (err) {
    setError(err.message)
} finally {
    setGenerating(false)
}
    }

    if (generating) return (
        <main className='loading-screen'>
            <div className='loading-box'>
                <div className='home-spinner' />
                <h1>Creating your interview plan...</h1>
                <p>This usually takes 10 to 20 seconds. Please don't close this page.</p>
            </div>
        </main>
    )

    if (loading) return (
        <main className='loading-screen'>
            <div className='loading-box'>
                <div className='home-spinner' />
                <p>Loading...</p>
            </div>
        </main>
    )

    return (
        <div className='home-page'>
            <header className='topbar'>
                <div className='topbar__inner'>
                    <div className='topbar__brand'>JobReady AI</div>
                    <nav className='topbar__actions'>
                        <button onClick={() => navigate("/progress")} className='topbar-link'>My Progress</button>
                        <button onClick={onLogout} className='logout-btn'>Logout</button>
                    </nav>
                </div>
            </header>

            <section className='hero'>
                <h1>Get Ready for Your <span className='highlight'>Next Interview</span></h1>
                <p>Paste a job post and upload your resume. You get practice questions, a day-by-day study plan, and a live mock interview with feedback.</p>
                <ol className='steps'>
                    <li><span>1</span> Paste the job post</li>
                    <li><span>2</span> Add your resume</li>
                    <li><span>3</span> Get your plan</li>
                </ol>
            </section>

            <div className='interview-card'>
                <div className='interview-card__body'>
                    <div className='panel panel--left'>
                        <div className='panel__header'>
                            <div className='panel__header-left'>
                                <span className='panel__icon'>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                                    </svg>
                                </span>
                                <div>
                                    <h2>The Job You Want</h2>
                                    <p className='panel__subtext'>Copy the job post from LinkedIn or any job site and paste it here.</p>
                                </div>
                            </div>
                            <span className='badge badge--required'>Required</span>
                        </div>
                        <textarea value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} className='panel__textarea' placeholder="Paste the full job description here..." maxLength={5000} />
                        <div className='panel__bottom'>
                            <span className='helper-text'>The more detail you paste, the better your questions.</span>
                            <div className='char-counter'>{jobDescription.length} / 5000 chars</div>
                        </div>
                    </div>

                    <div className='panel-divider' />

                    <div className='panel panel--right'>
                        <div className='panel__header'>
                            <div className='panel__header-left'>
                                <span className='panel__icon'>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                        <circle cx="12" cy="7" r="4" />
                                    </svg>
                                </span>
                                <div>
                                    <h2>About You</h2>
                                    <p className='panel__subtext'>Upload your resume, or write a few lines about yourself.</p>
                                </div>
                            </div>
                        </div>

                        <div className='upload-section'>
                            <label className='section-label'>Upload Resume <span className='badge badge--best'>Best Results</span></label>

                            <input ref={fileInputRef} hidden type='file' accept='.pdf,application/pdf' onChange={handleFileChange} />

                            {resumeFile ? (
                                <div className='file-chip'>
                                    <span className='file-chip__icon'>📄</span>
                                    <div className='file-chip__info'>
                                        <p>{resumeFile.name}</p>
                                        <small>{Math.round(resumeFile.size / 1024)} KB</small>
                                    </div>
                                    <button type='button' className='file-chip__remove' onClick={() => setResumeFile(null)}>Remove</button>
                                </div>
                            ) : (
                                <div
                                    className={`dropzone ${dragging ? 'dropzone--active' : ''}`}
                                    onClick={() => fileInputRef.current?.click()}
                                    onDrop={handleDrop}
                                    onDragOver={handleDragOver}
                                    onDragLeave={() => setDragging(false)}
                                >
                                    <span className='dropzone__icon'>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" />
                                            <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                                        </svg>
                                    </span>
                                    <p className='dropzone__title'>Click to upload or drag & drop</p>
                                    <p className='dropzone__subtitle'>PDF only (Max 3MB)</p>
                                </div>
                            )}
                        </div>

                        <div className='or-divider'><span>OR</span></div>

                        <div className='self-description'>
                            <label className='section-label' htmlFor='selfDescription'>Quick Self-Description</label>
<textarea
    value={selfDescription}
    onChange={(e) => setSelfDescription(e.target.value)}
    id='selfDescription'
    className='panel__textarea panel__textarea--short'
    maxLength={MAX_SELF_LENGTH}
    placeholder="Example: I am a final-year BCA student. I know Python and React, built a to-do app and a weather app during my course, and I am looking for a junior developer role."
/>
<div className='panel__bottom'>
    <span className='helper-text'>
        {!resumeFile && selfDescription.trim().length < MIN_SELF_LENGTH
            ? `Write at least ${MIN_SELF_LENGTH} characters: your skills, projects and experience.`
            : "Good. More detail gives better questions."}
    </span>
    <div className='char-counter'>{selfDescription.length} / {MAX_SELF_LENGTH} chars</div>
</div>
                        </div>

                        <div className='info-box'>
                            <span className='info-box__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="12" y1="8" x2="12" y2="12" stroke="#1a1f27" strokeWidth="2" />
                                    <line x1="12" y1="16" x2="12.01" y2="16" stroke="#1a1f27" strokeWidth="2" />
                                </svg>
                            </span>
                            <p>Add a <strong>resume</strong> or a short <strong>description about yourself</strong>. One is enough.</p>
                        </div>
                    </div>
                </div>

                {error && <div className='form-error'>{error}</div>}

                <div className='interview-card__footer'>
                    <span className='footer-info'>Questions, study plan and mock interview in one place</span>
                    <button onClick={handleGenerateReport} className='generate-btn'>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
                        </svg>
                        Create My Interview Plan
                    </button>
                </div>
            </div>

            {reports.length > 0 && (
                <section className='recent-reports'>
                    <div className='recent-reports__head'>
                        <h2>My Recent Interview Plans</h2>
                        <p>Open any plan you created before.</p>
                    </div>
                    <ul className='reports-list'>
                        {reports.map(report => (
                            <li key={report._id} className='report-item' onClick={() => navigate(`/interview/${report._id}`)}>
                                <div className='report-item__top'>
                                    <h3>{report.title || 'Untitled Position'}</h3>
                                    <p className={`match-score ${report.matchScore >= 80 ? 'score--high' : report.matchScore >= 60 ? 'score--mid' : 'score--low'}`}>{report.matchScore}% match</p>
                                </div>
                                <div className='report-item__bottom'>
    <p className='report-meta'>Created on {new Date(report.createdAt).toLocaleDateString()}</p>
    <button className='report-delete' onClick={(e) => handleDelete(e, report._id)}>Delete</button>
</div>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

<footer className='page-footer'>
    <span>Built by Me</span>
    <a href='https://github.com/your-username' target='_blank' rel='noreferrer'>GitHub</a>
    <a href='https://www.linkedin.com/in/your-username' target='_blank' rel='noreferrer'>LinkedIn</a>
</footer>
        </div>
    )
}

export default Home