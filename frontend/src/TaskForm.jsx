import { useState } from 'react'
import { apiRequest } from './api'
import { useAuth } from './context/AuthContext'

function TaskForm({ setTasks }) {
    const { token } = useAuth()

    const [title, setTitle] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()

        if(!title.trim()) {
            return
        }

        setError('')
        setLoading(true)

        try {
            const newTask = await apiRequest(
                '/api/tasks',
                {
                    method: 'POST',
                    body: JSON.stringify({
                        title: title.trim(),
                        completed: false
                    })
                },
                token
            )

            setTasks((previousTasks) => [...previousTasks, newTask])
            setTitle('')
        } catch(error) {
            setError(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <form className="task-form" onSubmit={handleSubmit}>
            <input
                className="task-input"
                type="text"
                placeholder="Enter a task..."
                value={title}
                onChange={(event) => setTitle(event.target.value)}
            />

            <button className="add-task-button" type="submit" disabled={loading}>
                {loading ? 'Adding...' : 'Add Task'}
            </button>

            {error && <p>{error}</p>}
        </form>
    )
}

export default TaskForm