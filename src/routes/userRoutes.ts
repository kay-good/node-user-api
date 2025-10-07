import { Router } from 'express'
import { register, login, getUserById, getAll, blockUser } from '../controllers/userController.js'
import { authenticate } from '../middleware/authMiddleware.js'

const router = Router()

router.post('/register', register)
router.post('/login', login)
router.get('/:id', authenticate, getUserById)
router.get('/', authenticate, getAll)
router.patch('/:id/block', authenticate, blockUser)

export default router
