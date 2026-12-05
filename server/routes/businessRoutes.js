
import express from 'express'

import {
  createBusiness,
  getMyBusiness,
  getAllBusinesses,
  updateBusiness,
  deleteBusiness,
} from '../controllers/businessController.js'

import {
  protect,
  authorize,
} from '../middleware/authMiddleware.js'

const router = express.Router()

// All business management routes require login
router.use(protect)

// Owner: create own business
// Admin: create business for an owner
router.post(
  '/',
  authorize('admin', 'owner'),
  createBusiness
)

// Owner: view own business
router.get(
  '/me',
  authorize('owner'),
  getMyBusiness
)

// Admin: view all businesses
router.get(
  '/',
  authorize('admin'),
  getAllBusinesses
)

// Owner: update own business
// Admin: update any business
router.put(
  '/:id',
  authorize('admin', 'owner'),
  updateBusiness
)

// Admin: delete business
router.delete(
  '/:id',
  authorize('admin'),
  deleteBusiness
)

export default router

