
import express from 'express'
import { protect, authorize } from '../middleware/authMiddleware.js'
import {
  getMyBusinessReviews,
  getAllReviewsAdmin,
} from '../controllers/reviewController.js'
import {
  getBusinessForReview,
  createReview,
} from '../controllers/reviewController.js'
import { moderateReview } from '../controllers/reviewController.js'
import reviewRateLimiter from '../middleware/reviewRateLimiter.js'

const router = express.Router()

router.get('/my-business', protect, authorize('owner'), getMyBusinessReviews)

router.get('/admin/all', protect, authorize('admin'), getAllReviewsAdmin)

// Public customer routes – no login required
router.get(
  '/business/:qrCodeId',
  getBusinessForReview
)

router.post('/:qrCodeId', reviewRateLimiter, createReview)

router.patch(
  '/admin/:reviewId/status',
  protect,
  authorize('admin'),
  moderateReview
)

export default router
