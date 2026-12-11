
import TaskForm from "../TaskForm.jsx";
import TaskList from "../TaskList.jsx";
import { apiRequest } from '../api'
import { useAuth } from '../context/AuthContext'
import "../App.css";
import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom'

function Dashboard() {
    const { token, user, logout } = useAuth()
    
    const navigate = useNavigate()

    function handleLogout() {
        logout()
        navigate('/login')
    }

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    async function fetchTasks() {
        try {
            const data = await apiRequest('/api/tasks', {}, token)
            setTasks(data)
        } catch(error) {
            setError(error.message)
        }finally {
            setLoading(false)
        }
    }

    fetchTasks()
  }, [token])

  async function toggleTask(taskId) {
    const task = tasks.find((task) => task.id === taskId)

    if(!task) return

    try{
        await apiRequest(
            `/api/tasks/${taskId}`,
            {
                method:'PUT',
                body: JSON.stringify({
                    title: task.title,
                    completed: !task.completed
                })
            },
            token
        )

        setTasks((previousTasks) =>
            previousTasks.map((task) =>
                task.id === taskId
                    ? { ...task, completed: !task.completed }
                    : task
                ))
    } catch(error) {
        setError(error.message)
    }
  }

  async function deleteTask(taskId) {
    try {
        await apiRequest(
            `/api/tasks/${taskId}`,
            {
                method: 'DELETE'
            },
            token
        )

        setTasks((previousTasks) =>
            previousTasks.filter((task) => task.id !== taskId)
    )
    } catch (error) {
        setError(error.message)
    }
  }

  async function editTask(taskId, newTitle) {
    const task = tasks.find((task) => task.id === taskId)

    if(!task || !newTitle.trim()) return

    try {
        await apiRequest(
            `/api/tasks/${taskId}`,
            {
                method: 'PUT',
                body: JSON.stringify({
                    title: newTitle.trim(),
                    completed: task.completed
                })
            },
            token
        )

        setTasks((previousTasks) =>
            previousTasks.map((task) =>
                task.id === taskId
                    ? { ...task, title:  newTitle.trim()}
                    : task))
    } catch (error) {
        setError(error.message)
  } 
  }

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active') {
      return !task.completed
    }

    if(filter === 'completed') {
      return task.completed
    }

    return true
  })

  const totalTasks = tasks.length

  const completedTasks = tasks.filter((task) => task.completed).length

  const activeTasks = tasks.filter((task) => !task.completed).length

  return (
    
    <main className="dashboard">
        <header className="dashboard-header">
            <div>
                <p className="dashboard-label">TASK MANAGER</p>
                <h1>My Workspace</h1>
                {user && (
                    <p className="welcome-text">
                        Welcome back, {user.name}.
                    </p>
                )}
            </div>

            <button className="logout-button" onClick={handleLogout}>
                Logout
            </button>
        </header>

        {loading && <p className="status-message">Loading tasks...</p>}
        {error && <p className="error-message">{error}</p>}

        <section className="stats-grid">
            <div className="stat-card">
                <p>Total tasks</p>
                <h2>{totalTasks}</h2>
            </div>

            <div className="stat-card">
                <p>Active tasks</p>
                <h2>{activeTasks}</h2>
            </div>

            <div className="stat-card">
                <p>Completed tasks</p>
                <h2>{completedTasks}</h2>
            </div>
        </section>

        <section className="tasks-section">
            <div className="section-heading">
                <div>
                    <h2>Your tasks</h2>
                    <p>Keep track of what needs to get done.</p>
                </div>
            </div>

            <TaskForm setTasks={setTasks} />

            <div className="filter-buttons">
                <button
                    className={filter === 'all' ? 'active' : ''}
                    onClick={() => setFilter('all')}
                >
                    All
                </button>

                <button
                    className={filter === 'active' ? 'active' : ''}
                    onClick={() => setFilter('active')}
                >
                    Active
                </button>

                <button
                    className={filter === 'completed' ? 'active' : ''}
                    onClick={() => setFilter('completed')}
                >
                    Completed
                </button>
            </div>

            <TaskList
                tasks={filteredTasks}
                toggleTask={toggleTask}
                deleteTask={deleteTask}
                editTask={editTask}
            />
        </section>
    </main>
)

}

export default Dashboard
