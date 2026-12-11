import { createContext, useContext, useState, useEffect } from 'react'
import { apiRequest } from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [token, setToken] = useState(
        () => sessionStorage.getItem('token')
    )

    const [user, setUser] = useState(null)

    useEffect(() => {
        if(!token) {
            setUser(null)
            return
        }

        async function fetchUser() {
            try {
                const data = await apiRequest('/api/auth/me', {}, token)
                setUser(data.user)
            } catch(error) {
                console.error('Failed to retrieve user:', error.message)
                logout()
            }
        }

        fetchUser()
    }, [token])

    async function register(name, email, password) {
        return await apiRequest('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password })
        })
    }

    async function login(email, password) {
        const data = await apiRequest('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        })

        sessionStorage.setItem('token', data.token)
        setToken(data.token)
        setUser(data.user)

        return data
    }

    function logout() {
        sessionStorage.removeItem('token')
        setToken(null)
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{
            token,
            user,
            register,
            login,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    return useContext(AuthContext)
}