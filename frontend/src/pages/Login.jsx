import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Login() {
    const { login } = useAuth()
    const navigate = useNavigate()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()
        setError('')
        setLoading(true)

        try {
            await login(email, password)
            navigate('/dashboard')
        } catch(error) {
            setError(error.message)
        } finally {
            setLoading(false)
        }
    }


return (
    <main className="auth-page">
        <div className="auth-card">
            <p className="auth-label">TASK MANAGER</p>

            <h1>Welcome back</h1>
            <p className="auth-description">
                Sign in and pick up where you left off.
            </p>

            <form className="auth-form" onSubmit={handleSubmit}>
                <label htmlFor="email">Email address</label>
                <input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                />

                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                />

                {error && <p className="auth-error">{error}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? 'Logging in...' : 'Login'}
                </button>
            </form>

            <p className="auth-footer">
                Don't have an account? <Link to="/register">Create one</Link>
            </p>
        </div>
    </main>
)

}

export default Login