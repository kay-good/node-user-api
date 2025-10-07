import type { Request, Response, NextFunction } from 'express'
import { verifyToken } from '../utils/jwt.js'

export interface AuthRequest extends Request {
  user?: {
    id: number
    role: 'admin' | 'user'
  }
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization
  if (!authHeader) return res.status(401).json({ message: 'Missing Authorization header' })

  const token = authHeader.split(' ')[1]
  if (!token) {
    return res.status(401).json({ message: 'Missing token' })
  }
  try {
    const decoded = verifyToken(token) as { id: number; role: 'admin' | 'user' }
    req.user = decoded
    next()
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' })
  }
}
