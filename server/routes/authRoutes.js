
import express from 'express'

import {
  registerOwner,
  loginUser,
  getOwnerProfile,
  updateOwnerProfile,
  changeOwnerPassword,
} from '../controllers/authController.js'

import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

// Public routes
router.post('/register', registerOwner)
router.post('/login', loginUser)

// Protected current-user route
router.get('/me', protect, (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      isActive: req.user.isActive,
      approvalStatus: req.user.approvalStatus,
    },
  })
})

// Owner account management
router.get('/profile', protect, getOwnerProfile)
router.put('/profile', protect, updateOwnerProfile)
router.patch('/change-password', protect, changeOwnerPassword)

export default router
