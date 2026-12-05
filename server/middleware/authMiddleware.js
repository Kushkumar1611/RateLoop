
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Authentication required',
      })
    }

    const token = authHeader.split(' ')[1]

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    )

    const user = await User.findById(decoded.id)

    if (!user || !user.isActive) {
      return res.status(401).json({
        message: 'Account unavailable',
      })
    }

    // Admin accounts do not require owner approval.
    if (user.role === 'owner') {
      if (user.approvalStatus === 'rejected') {
        return res.status(403).json({
          message: 'Your account approval was rejected. Contact the administrator.',
          approvalStatus: 'rejected',
        })
      }

      // Missing approvalStatus on older accounts is treated as pending.
      if (user.approvalStatus !== 'approved') {
        return res.status(403).json({
          message: 'Your account is waiting for admin approval.',
          approvalStatus: 'pending',
        })
      }
    }

    req.user = user

    next()
  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired token',
    })
  }
}

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Access denied',
      })
    }

    next()
  }
}
