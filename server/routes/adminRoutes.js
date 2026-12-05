
import express from 'express'

import {
  getPendingOwners,
  getAllOwners,
  updateOwnerApproval,
  updateOwnerStatus,
} from '../controllers/adminController.js'

import {
  protect,
  authorize,
} from '../middleware/authMiddleware.js'

const router = express.Router()

// All admin routes require admin authentication
router.use(protect, authorize('admin'))

router.patch('/owners/:id/status', updateOwnerStatus)

// Get pending owner registrations
router.get('/owners/pending', getPendingOwners)

// Get all owner accounts
router.get('/owners', getAllOwners)

// Approve or reject an owner
router.patch('/owners/:id/approval', updateOwnerApproval)

export default router
