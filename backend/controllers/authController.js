const pool = require('../config/database')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const register = async (req, res) => {
    try {
        const { name, email, password } = req.body

        if(
            typeof name !== 'string' ||
            !name.trim() ||
            typeof email !== 'string' ||
            !email.trim() ||
            typeof password !== 'string' ||
            password.length < 8
        ) {
            return res.status(400).json({
                message: 'Enter a valid name, email and password of at least 8 characters'
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        const passwordHash = await bcrypt.hash(password, 12)

        const result = await pool.query(`
            INSERT INTO users(name, email, password_hash)
            VALUES($1, $2, $3)
            RETURNING id, name, email, created_at`,
        [name.trim(), normalizedEmail, passwordHash]
    )

    res.status(201).json({
        message: 'Account created successfully',
        user: result.rows[0]
    })
    } catch(error) {
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'An account with this email already exists'
            })
        }

        console.error('Registration error:', error.message)

        res.status(500).json({
            message: 'Registration failed'
        })
    }
}

const login = async (req, res) => {
    try {
        const { email, password } = req.body
        
        if(
            typeof email !== 'string' ||
            !email.trim() ||
            typeof password !== 'string' ||
            !password
        ) {
            return res.status(400).json({
                message: 'Email and password are required'
            })
        }

        const result = await pool.query(`
            SELECT * FROM users WHERE email = $1`,
        [email.trim().toLowerCase()])

        if(result.rows.length === 0) {
            return res.status(401).json({
                message: 'Invalid email or password'
            })
        }

        const user = result.rows[0]

        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        )
        
        if(!passwordMatches) {
            return res.status(401).json({
                message: 'Invalid email or password'
            })
        }

        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        )

        res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        })

    } catch(error) {
        console.error('Login error:', error.message)

        res.status(500).json({
            message: 'Login failed'
        })

    }
}

const getMe = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, name, email, created_at
            FROM users
            WHERE id = $1`,
            [req.user.id]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'User not found'
            })
        }

        res.status(200).json({
            user: result.rows[0]
        })
    } catch(error) {
        console.error('Get user error:', error.message)

        res.status(500).json({
            message: 'Failed to retrieve user'
        })
    }
}

module.exports = { register, login, getMe }