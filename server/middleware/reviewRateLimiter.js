
import rateLimit from 'express-rate-limit'

const reviewRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10, // Maximum 10 submissions per IP per window
  standardHeaders: 'draft-8',
  legacyHeaders: false,

  message: {
    success: false,
    message: 'Too many review submissions. Please try again later.',
  },

  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many review submissions. Please try again after 15 minutes.',
    })
  },
})

export default reviewRateLimiter
