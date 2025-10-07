import type { Request, Response } from 'express'
import type { AuthRequest } from '../middleware/authMiddleware.js'
import * as userService from '../services/userService.js'
import { signToken } from '../utils/jwt.js'
import { comparePassword } from '../utils/password.js'

export const register = async (req: Request, res: Response) => {
  try {
    const { fullName, birthdate, email, password } = req.body

    if (!email || !password || !fullName || !birthdate) {
      return res.status(400).json({ message: 'Full name, email, and password are required' })
    }

    const existing = await userService.findUserByEmail(email)
    if (existing) {
      return res.status(400).json({ message: 'Email already registered' })
    }

    await userService.createUser({ fullName, birthdate, email, password })
    res.status(201).json({ message: 'User registered successfully' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Registration failed' })
  }
}

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body
    const user = await userService.findUserByEmail(email)

    if (!user) return res.status(401).json({ message: 'Invalid credentials' })

    const isValid = await comparePassword(password, user.password)
    if (!isValid) return res.status(401).json({ message: 'Invalid credentials' })

    if (user.status !== 'active')
      return res.status(403).json({ message: 'User inactive, contact admin' })

    const token = signToken({ id: user.id, role: user.role })
    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Login failed' })
  }
}

export const getUserById = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id)
    if (!req.user) return res.status(401).json({ message: 'Not authenticated' })

    if (req.user.role !== 'admin' && req.user.id !== id) {
      return res.status(403).json({ message: 'Forbidden' })
    }

    const user = await userService.findUserById(id)
    if (!user) return res.status(404).json({ message: 'User not found' })

    const { password, ...safeUser } = user
    res.json(safeUser)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Error fetching user' })
  }
}

export const getAll = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Not authenticated' })

    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' })
    }

    const allUsers = await userService.getAllUsers()

    const safeUsers = allUsers.map(({ password, ...user }) => user)
    res.json(safeUsers)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Failed to fetch users' })
  }
}

export const blockUser = async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id)
    if (!req.user) return res.status(401).json({ message: 'Not authenticated' })

    if (req.user.role !== 'admin' && req.user.id !== id) {
      return res.status(403).json({ message: 'Forbidden' })
    }

    const user = await userService.findUserById(id)
    if (!user) return res.status(404).json({ message: 'User not found' })

    if (user.status === 'inactive')
      return res.status(400).json({ message: 'User already inactive' })

    await userService.updateUserStatus(id, 'inactive')
    res.json({ message: 'User has been blocked successfully' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Failed to block user' })
  }
}
