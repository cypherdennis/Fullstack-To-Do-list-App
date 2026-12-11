import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Register() {
    const { register } = useAuth()
    const navigate = useNavigate()

    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()
        setError('')
        setLoading(true)

        try {
            await register(name, email, password)
            navigate('/login')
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

            <h1>Create your account</h1>
            <p className="auth-description">
                Get organized. Stay focused. Get things done.
            </p>

            <form className="auth-form" onSubmit={handleSubmit}>
                <label htmlFor="name">Full name</label>
                <input
                    id="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                />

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
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    minLength={8}
                    required
                />

                {error && <p className="auth-error">{error}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? 'Creating account...' : 'Create account'}
                </button>
            </form>

            <p className="auth-footer">
                Already have an account? <Link to="/login">Login</Link>
            </p>
        </div>
    </main>
)


}

export default Register