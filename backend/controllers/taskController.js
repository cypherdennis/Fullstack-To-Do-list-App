const pool = require('../config/database')

const getTasks = async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM tasks WHERE user_id = $1 ORDER BY created_at DESC',
            [req.user.id]
        )

        res.status(200).json(result.rows)
    } catch (error) {
        console.error('Error fetching tasks:', error.message)

        res.status(500).json({
            message: 'Failed to fetch tasks'
        })
    }
}

const createTask = async (req, res) => {
    try {
        const { title, completed } = req.body;
        const user_id = req.user.id

        if(typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({
                message: 'User ID and a valid task title are required'
            })
        }

        const result = await pool.query(
            `INSERT INTO tasks(user_id, title, completed) 
            VALUES($1, $2, $3)
            RETURNING *`,
            [user_id, title.trim(), completed ?? false]
        )

        res.status(201).json(result.rows[0])

    } catch(error) {
        console.error('Error creating task:', error.message)

        res.status(500).json({
            message: 'Failed to create task'
        })
    }
}

const updateTask = async (req, res) => {
    try {
        const { id } = req.params
        const { title, completed } = req.body

        if(!title || typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({
                message: 'A valid task title is required'
            })
        }

        if (typeof completed !== 'boolean') {
            return res.status(400).json({
                message: 'Completed must be true or false'
            })
        }

        const result = await pool.query(
            `UPDATE tasks
            SET title = $1, completed = $2, updated_at = NOW()
            WHERE id = $3 AND user_id = $4
            RETURNING *`,
            [title.trim(), completed, id, req.user.id]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Task not found'
            })
        }

        res.status(200).json(result.rows[0])
    } catch(error) {
        console.error('Error updating task:', error.message)

        res.status(500).json({
            message: 'Failed to update task'
        })
    }
}

const deleteTask = async (req, res) => {
    try {
        const { id } = req.params

        const result = await pool.query(`
            DELETE FROM tasks
            WHERE id = $1 AND user_id = $2
            RETURNING *`,
        [id, req.user.id])

        if (result.rows.length === 0) {
            res.status(404).json({
                message: 'Task not found'
            })
        }

        res.status(200).json({
            message: 'Task deleted successfully',
            result: result.rows[0]
        })

    } catch(error) {
        console.error('Error deleting task:', error.message)

        res.status(500).json({
            message: 'Failed to delete task'
        })
    }
}

module.exports = { getTasks, createTask, updateTask, deleteTask }