import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import "../auth.form.scss"
import { useAuth } from '../hooks/useAuth'
import AuthBrand from '../components/AuthBrand'

const Login = () => {
    const { loading, handleLogin } = useAuth()
    const navigate = useNavigate()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState("")

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        const success = await handleLogin({ email, password })
        if (success) navigate('/')
        else setError("Invalid email or password.")
    }

    return (
        <main className="auth-page">
            <AuthBrand />
            <section className="auth-panel">
                <div className="auth-card">
                    <h1>Welcome back</h1>
                    <p className="auth-card__sub">Log in to continue your interview prep.</p>

                    {error && <div className="auth-error">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label htmlFor="email">Email</label>
                            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" id="email" placeholder="you@example.com" autoComplete="email" required />
                        </div>
                        <div className="input-group">
                            <label htmlFor="password">Password</label>
                            <div className="password-wrap">
                                <input value={password} onChange={(e) => setPassword(e.target.value)} type={showPassword ? "text" : "password"} id="password" placeholder="Enter your password" autoComplete="current-password" required />
                                <button type="button" className="password-toggle" onClick={() => setShowPassword(p => !p)}>
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>
                        <button className="auth-btn" type="submit" disabled={loading}>
                            {loading ? "Logging in..." : "Log in"}
                        </button>
                    </form>

                    <p className="auth-switch">New here? <Link to="/register">Create an account</Link></p>
                </div>
            </section>
        </main>
    )
}

export default Login