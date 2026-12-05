
import User from '../models/User.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  )
}

// OWNER REGISTRATION
export const registerOwner = async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: 'All fields are required',
      })
    }

    if (name.trim().length < 2 || name.trim().length > 80) {
      return res.status(400).json({
        message: 'Name must be between 2 and 80 characters',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailValid.test(normalizedEmail)) {
      return res.status(400).json({
        message: 'Enter a valid email address',
      })
    }

    if (password.length < 8 || password.length > 72) {
      return res.status(400).json({
        message: 'Password must be 8–72 characters',
      })
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    })

    if (existingUser) {
      return res.status(409).json({
        message: 'Email already registered',
      })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: 'owner',
      isActive: true,
      approvalStatus: 'pending',
    })

    return res.status(201).json({
      success: true,
      message:
        'Registration successful. Please wait for admin approval before logging in.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        approvalStatus: user.approvalStatus,
      },
    })
  } catch (error) {
    console.error('OWNER REGISTRATION ERROR:', error)

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Email already registered',
      })
    }

    return res.status(500).json({
      message: 'Registration failed',
    })
  }
}

// LOGIN FOR ADMIN AND OWNER
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: 'Email and password are required',
      })
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select('+password')

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: 'Invalid email or password',
      })
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: 'Your account is inactive',
      })
    }

    if (user.role === 'owner') {
      if (user.approvalStatus === 'rejected') {
        return res.status(403).json({
          message:
            'Your account approval was rejected. Please contact the administrator.',
          approvalStatus: 'rejected',
        })
      }

      if (user.approvalStatus !== 'approved') {
        return res.status(403).json({
          message: 'Your account is waiting for admin approval.',
          approvalStatus: 'pending',
        })
      }
    }

    const token = generateToken(user)

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        approvalStatus: user.approvalStatus,
      },
    })
  } catch (error) {
    console.error('LOGIN ERROR:', error)

    return res.status(500).json({
      message: 'Login failed',
    })
  }
}

// GET OWNER ACCOUNT PROFILE
export const getOwnerProfile = async (req, res) => {
  try {
    if (req.user.role !== 'owner') {
      return res.status(403).json({
        message: 'Only business owners can access this profile',
      })
    }

    const user = await User.findById(req.user._id).select(
      'name email role isActive approvalStatus createdAt'
    )

    if (!user) {
      return res.status(404).json({
        message: 'Account not found',
      })
    }

    return res.status(200).json({
      success: true,
      user,
    })
  } catch (error) {
    console.error('GET OWNER PROFILE ERROR:', error)

    return res.status(500).json({
      message: 'Unable to load account profile',
    })
  }
}

// UPDATE OWNER ACCOUNT PROFILE
export const updateOwnerProfile = async (req, res) => {
  try {
    if (req.user.role !== 'owner') {
      return res.status(403).json({
        message: 'Only business owners can update this profile',
      })
    }

    const allowedFields = ['name', 'email']
    const receivedFields = Object.keys(req.body || {})

    const unsupportedFields = receivedFields.filter(
      (field) => !allowedFields.includes(field)
    )

    if (unsupportedFields.length > 0) {
      return res.status(400).json({
        message: 'Only name and email can be updated',
      })
    }

    const updates = {}

    if (Object.prototype.hasOwnProperty.call(req.body, 'name')) {
      const { name } = req.body

      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({
          message: 'Name is required',
        })
      }

      if (name.trim().length < 2 || name.trim().length > 80) {
        return res.status(400).json({
          message: 'Name must be between 2 and 80 characters',
        })
      }

      updates.name = name.trim()
    }

    if (Object.prototype.hasOwnProperty.call(req.body, 'email')) {
      const { email } = req.body

      if (typeof email !== 'string' || !email.trim()) {
        return res.status(400).json({
          message: 'Email is required',
        })
      }

      const normalizedEmail = email.trim().toLowerCase()
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

      if (!emailValid.test(normalizedEmail)) {
        return res.status(400).json({
          message: 'Enter a valid email address',
        })
      }

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: req.user._id },
      })

      if (existingUser) {
        return res.status(409).json({
          message: 'This email address is already registered',
        })
      }

      updates.email = normalizedEmail
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: 'No profile changes provided',
      })
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).select('name email role isActive approvalStatus createdAt')

    if (!user) {
      return res.status(404).json({
        message: 'Account not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Account profile updated successfully',
      user,
    })
  } catch (error) {
    console.error('UPDATE OWNER PROFILE ERROR:', error)

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'This email address is already registered',
      })
    }

    return res.status(500).json({
      message: 'Unable to update account profile',
    })
  }
}

// CHANGE OWNER PASSWORD
export const changeOwnerPassword = async (req, res) => {
  try {
    if (req.user.role !== 'owner') {
      return res.status(403).json({
        message: 'Only business owners can change their password here',
      })
    }

    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = req.body || {}

    if (
      typeof currentPassword !== 'string' ||
      typeof newPassword !== 'string' ||
      typeof confirmPassword !== 'string' ||
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      return res.status(400).json({
        message: 'All password fields are required',
      })
    }

    if (newPassword.length < 8 || newPassword.length > 72) {
      return res.status(400).json({
        message: 'New password must be 8–72 characters',
      })
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: 'New password and confirmation do not match',
      })
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        message: 'New password must be different from current password',
      })
    }

    const user = await User.findById(req.user._id).select('+password')

    if (!user) {
      return res.status(404).json({
        message: 'Account not found',
      })
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.password
    )

    if (!passwordMatches) {
      return res.status(401).json({
        message: 'Current password is incorrect',
      })
    }

    user.password = await bcrypt.hash(newPassword, 12)
    await user.save()

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully. Please log in again.',
    })
  } catch (error) {
    console.error('CHANGE OWNER PASSWORD ERROR:', error)

    return res.status(500).json({
      message: 'Unable to change password',
    })
  }
}
