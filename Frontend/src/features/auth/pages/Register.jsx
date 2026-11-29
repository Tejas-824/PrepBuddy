import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import "../auth.form.scss"
import AuthBrand from '../components/AuthBrand'

const Register = () => {
    const navigate = useNavigate()
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState("")
    const { loading, handleRegister } = useAuth()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        const success = await handleRegister({ username, email, password })
        if (success) navigate("/")
        else setError("Could not create your account. The email or username may already be taken.")
    }

    return (
        <main className="auth-page">
            <AuthBrand />
            <section className="auth-panel">
                <div className="auth-card">
                    <h1>Create your account</h1>
                    <p className="auth-card__sub">Free forever. Start practicing in a minute.</p>

                    {error && <div className="auth-error">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label htmlFor="username">Username</label>
                            <input value={username} onChange={(e) => setUsername(e.target.value)} type="text" id="username" placeholder="At least 3 characters" autoComplete="username" minLength={3} required />
                        </div>
                        <div className="input-group">
                            <label htmlFor="email">Email</label>
                            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" id="email" placeholder="you@example.com" autoComplete="email" required />
                        </div>
                        <div className="input-group">
                            <label htmlFor="password">Password</label>
                            <div className="password-wrap">
                                <input value={password} onChange={(e) => setPassword(e.target.value)} type={showPassword ? "text" : "password"} id="password" placeholder="At least 8 characters" autoComplete="new-password" minLength={8} required />
                                <button type="button" className="password-toggle" onClick={() => setShowPassword(p => !p)}>
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>
                        <button className="auth-btn" type="submit" disabled={loading}>
                            {loading ? "Creating account..." : "Create account"}
                        </button>
                    </form>

                    <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
                </div>
            </section>
        </main>
    )
}

export default Register