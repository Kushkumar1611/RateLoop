
import Business from '../models/Business.js'
import Review from '../models/Review.js'
import mongoose from 'mongoose'

// Check whether a business is allowed to receive reviews
const isBusinessAvailableForReviews = (business) => {
  if (!business || !business.isActive) {
    return false
  }

  const owner = business.owner

  if (!owner) {
    return false
  }

  return (
    owner.role === 'owner' &&
    owner.isActive === true &&
    owner.approvalStatus === 'approved'
  )
}

// Reusable query for public QR review access
const findAvailableBusiness = async (qrCodeId) => {
  const business = await Business.findOne({
    qrCodeId,
    isActive: true,
  }).populate('owner', 'role isActive approvalStatus')

  if (!isBusinessAvailableForReviews(business)) {
    return null
  }

  return business
}

// PUBLIC: GET BUSINESS DETAILS USING QR ID
export const getBusinessForReview = async (req, res) => {
  try {
    const { qrCodeId } = req.params

    const business = await findAvailableBusiness(qrCodeId)

    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'This business is currently unavailable and cannot accept reviews.',
        unavailable: true,
      })
    }

    return res.status(200).json({
      success: true,
      business: {
        _id: business._id,
        name: business.name,
        category: business.category,
        description: business.description,
        city: business.city,
        qrCodeId: business.qrCodeId,
      },
    })
  } catch (error) {
    console.error('GET REVIEW BUSINESS ERROR:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to load business',
    })
  }
}

// PUBLIC: SUBMIT CUSTOMER REVIEW
export const createReview = async (req, res) => {
  try {
    const { qrCodeId } = req.params

    const {
      customerName,
      customerPhone,
      rating,
      service,
      comment,
    } = req.body || {}

    // Check business AND owner status before accepting a review
    const business = await findAvailableBusiness(qrCodeId)

    if (!business) {
      return res.status(403).json({
        success: false,
        message: 'This business is currently unavailable and cannot accept reviews.',
        unavailable: true,
      })
    }

    // Customer name is compulsory
    if (
      typeof customerName !== 'string' ||
      customerName.trim().length < 2 ||
      customerName.trim().length > 80
    ) {
      return res.status(400).json({
        success: false,
        message: 'Customer name is required (2–80 characters)',
      })
    }

    const normalizedName = customerName.trim()

    // Contact number is optional
    if (
      customerPhone !== undefined &&
      customerPhone !== null &&
      (
        typeof customerPhone !== 'string' ||
        customerPhone.trim().length > 20
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Contact number must be 20 characters or fewer',
      })
    }

    const normalizedPhone =
      typeof customerPhone === 'string'
        ? customerPhone.trim()
        : ''

    // Validate rating
    const numericRating = Number(rating)

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        message: 'Rating must be between 1 and 5',
      })
    }

    // Validate feedback
    if (
      typeof comment !== 'string' ||
      !comment.trim() ||
      comment.trim().length > 1000
    ) {
      return res.status(400).json({
        message: 'Valid feedback is required (maximum 1000 characters)',
      })
    }

    // Validate service
    if (
      service !== undefined &&
      (
        typeof service !== 'string' ||
        service.trim().length > 100
      )
    ) {
      return res.status(400).json({
        message: 'Service must be 100 characters or fewer',
      })
    }

    const normalizedNameForCheck = normalizedName.toLowerCase()
    const normalizedComment = comment.trim().toLowerCase()

    // Check for an identical submission in the last 2 minutes
    const recentReviews = await Review.find({
      business: business._id,
      rating: numericRating,
      createdAt: {
        $gte: new Date(Date.now() - 2 * 60 * 1000),
      },
    })
      .select('customerName comment')
      .limit(20)
      .lean()

    const duplicateReview = recentReviews.some((review) => {
      const existingName = (review.customerName || '')
        .trim()
        .toLowerCase()

      const existingComment = (review.comment || '')
        .trim()
        .toLowerCase()

      return (
        existingName === normalizedNameForCheck &&
        existingComment === normalizedComment
      )
    })

    if (duplicateReview) {
      return res.status(409).json({
        success: false,
        message: 'You have already submitted this review. Thank you!',
      })
    }

    // Save review
    const review = await Review.create({
      business: business._id,
      customerName: normalizedName,
      customerPhone: normalizedPhone,
      rating: numericRating,
      service: service?.trim() || '',
      comment: comment.trim(),
    })

    return res.status(201).json({
      success: true,
      message: 'Review submitted successfully',

      review: {
        id: review._id,
        customerName: review.customerName,
        customerPhone: review.customerPhone,
        rating: review.rating,
        service: review.service,
        comment: review.comment,
        createdAt: review.createdAt,
      },

      // Used to open the owner's normal WhatsApp
      whatsappNumber: business.whatsappNumber,

      businessName: business.name,
    })
  } catch (error) {
    console.error('CREATE REVIEW ERROR:', error)

    return res.status(500).json({
      message: 'Review submission failed',
    })
  }
}

// OWNER: GET OWN BUSINESS REVIEWS
export const getMyBusinessReviews = async (req, res) => {
  try {
    const business = await Business.findOne({
      owner: req.user._id,
      isActive: true,
    })

    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'No active business found',
      })
    }

    const reviews = await Review.find({
      business: business._id,
      $or: [
        { status: 'visible' },
        { status: { $exists: false } },
      ],
    })
      .sort({ createdAt: -1 })
      .lean()

    const totalReviews = reviews.length

    const averageRating = totalReviews
      ? reviews.reduce(
          (sum, review) => sum + review.rating,
          0
        ) / totalReviews
      : 0

    const ratingCounts = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    }

    reviews.forEach((review) => {
      ratingCounts[review.rating] += 1
    })

    return res.status(200).json({
      success: true,
      business: {
        id: business._id,
        name: business.name,
      },
      analytics: {
        totalReviews,
        averageRating: Number(averageRating.toFixed(1)),
        ratingCounts,
      },
      reviews,
    })
  } catch (error) {
    console.error('GET OWNER REVIEWS ERROR:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch reviews',
    })
  }
}

// ADMIN: GET ALL REVIEWS
export const getAllReviewsAdmin = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate('business', 'name city')
      .sort({ createdAt: -1 })
      .lean()

    return res.status(200).json({
      success: true,
      totalReviews: reviews.length,
      reviews,
    })
  } catch (error) {
    console.error('GET ADMIN REVIEWS ERROR:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch all reviews',
    })
  }
}

// ADMIN: HIDE OR RESTORE REVIEW
export const moderateReview = async (req, res) => {
  try {
    const { reviewId } = req.params
    const { status } = req.body

    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid review ID',
      })
    }

    if (!['visible', 'hidden'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be visible or hidden',
      })
    }

    const review = await Review.findById(reviewId)

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      })
    }

    review.status = status
    review.moderatedAt = new Date()
    review.moderatedBy = req.user._id

    await review.save()

    return res.status(200).json({
      success: true,
      message: `Review ${status === 'hidden' ? 'hidden' : 'restored'} successfully`,
      review: {
        _id: review._id,
        status: review.status,
        moderatedAt: review.moderatedAt,
      },
    })
  } catch (error) {
    console.error('MODERATE REVIEW ERROR:', error)

    return res.status(500).json({
      success: false,
      message: 'Failed to moderate review',
    })
  }
}
