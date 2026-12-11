const express = require('express');
const cors = require('cors')
const pool = require('./config/database');
const taskRoutes = require('./routes/taskRoutes')
const authRoutes = require('./routes/authRoutes')

const app = express()

app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173'
}))


app.use(express.json())
app.use('/api/tasks', taskRoutes)
app.use('/api/auth', authRoutes)

app.get('/', (req, res) => {
    res.send('Task Manager API is running!')
})

app.get('/api/health/db', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()')

        res.json({
            message: 'Database connected successfully',
            time: result.rows[0].now
        })
    } catch(error) {
        console.error('Database connection failed:', error.message)

        res.status(500).json({
            message: 'Database connection failed'
        })
    }
})

module.exports = app