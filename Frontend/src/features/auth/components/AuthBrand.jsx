import React from "react"

// Left panel shared by Login and Register
const AuthBrand = () => (
    <aside className="auth-brand">
        <div className="auth-brand__logo">JobReady AI</div>
        <div>
            <h2>Practice interviews. Land the offer.</h2>
            <p>Your free AI coach for the job you want.</p>
            <ul>
                <li><span>✓</span> Questions tailored to the job you want</li>
                <li><span>✓</span> Live mock interview with instant feedback</li>
                <li><span>✓</span> Resume and cover letter written for each role</li>
            </ul>
        </div>
        <small>Free to use · Built with Gemini</small>
    </aside>
)

export default AuthBrand