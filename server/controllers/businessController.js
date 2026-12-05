
import Business from '../models/Business.js'
import User from '../models/User.js'
import { randomUUID } from 'crypto'

const allowedCategories = [
  'Restaurant',
  'Salon',
  'Hotel',
  'Healthcare',
  'Retail',
  'Automobile',
  'Education',
  'IT',
  'Other',
]

const editableFields = [
  'name',
  'category',
  'email',
  'phone',
  'whatsappNumber',
  'address',
  'city',
  'state',
  'description',
]

const sendError = (res, status, message) => {
  return res.status(status).json({
    success: false,
    message,
  })
}

// CREATE BUSINESS
export const createBusiness = async (req, res) => {
  try {
    if (!req.user || !['admin', 'owner'].includes(req.user.role)) {
      return sendError(res, 403, 'Access denied')
    }

    const {
      name,
      category,
      email,
      phone,
      whatsappNumber,
      address,
      city,
      state,
      description,
      ownerId,
    } = req.body

    if (
      !name?.trim() ||
      !category ||
      !whatsappNumber?.trim() ||
      !address?.trim() ||
      !city?.trim()
    ) {
      return sendError(res, 400, 'Please fill all required fields')
    }

    if (!allowedCategories.includes(category)) {
      return sendError(res, 400, 'Invalid business category')
    }

    if (email?.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

      if (!emailRegex.test(email.trim())) {
        return sendError(res, 400, 'Please enter a valid business email')
      }
    }

    if (description && description.trim().length > 500) {
      return sendError(res, 400, 'Description cannot exceed 500 characters')
    }

    const targetOwnerId =
      req.user.role === 'admin'
        ? ownerId
        : req.user._id.toString()

    if (!targetOwnerId) {
      return sendError(res, 400, 'Owner ID is required for admin')
    }

    const owner = await User.findById(targetOwnerId)

    if (!owner || owner.role !== 'owner' || !owner.isActive) {
      return sendError(res, 400, 'Valid active owner account required')
    }

    if (owner.approvalStatus !== 'approved') {
      return res.status(403).json({
        success: false,
        message: 'This owner must be approved before business creation.',
        approvalStatus: owner.approvalStatus || 'pending',
      })
    }

    const existing = await Business.findOne({
      owner: targetOwnerId,
    })

    if (existing) {
      return sendError(res, 409, 'This owner already has a business')
    }

    const business = await Business.create({
      name: name.trim(),
      category,
      owner: targetOwnerId,
      email: email?.trim().toLowerCase() || '',
      phone: phone?.trim() || '',
      whatsappNumber: whatsappNumber.trim(),
      address: address.trim(),
      city: city.trim(),
      state: state?.trim() || 'Gujarat',
      description: description?.trim() || '',
      qrCodeId: randomUUID(),
    })

    return res.status(201).json({
      success: true,
      message: 'Business created successfully',
      business,
    })
  } catch (error) {
    console.error('CREATE BUSINESS ERROR:', error)

    if (error.code === 11000) {
      return sendError(res, 409, 'Owner or business already exists')
    }

    return sendError(res, 500, 'Business creation failed')
  }
}

// GET CURRENT OWNER BUSINESS
export const getMyBusiness = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'owner') {
      return sendError(res, 403, 'Owner access required')
    }

    const business = await Business.findOne({
      owner: req.user._id,
    }).populate('owner', 'name email isActive approvalStatus')

    return res.status(200).json({
      success: true,
      business,
    })
  } catch (error) {
    console.error('GET MY BUSINESS ERROR:', error)
    return sendError(res, 500, 'Unable to fetch business')
  }
}

// ADMIN: GET ALL BUSINESSES
export const getAllBusinesses = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return sendError(res, 403, 'Admin access required')
    }

    const businesses = await Business.find()
      .populate('owner', 'name email isActive approvalStatus')
      .sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      total: businesses.length,
      businesses,
    })
  } catch (error) {
    console.error('GET BUSINESSES ERROR:', error)
    return sendError(res, 500, 'Unable to fetch businesses')
  }
}

// UPDATE BUSINESS
export const updateBusiness = async (req, res) => {
  try {
    if (!req.user || !['admin', 'owner'].includes(req.user.role)) {
      return sendError(res, 403, 'Access denied')
    }

    const business = await Business.findById(req.params.id)

    if (!business) {
      return sendError(res, 404, 'Business not found')
    }

    // OWNERS CAN ONLY UPDATE THEIR OWN BUSINESS
    if (
      req.user.role === 'owner' &&
      business.owner.toString() !== req.user._id.toString()
    ) {
      return sendError(res, 403, 'Access denied')
    }

    // NEVER ALLOW OWNER OR QR ID CHANGES
    if (
      Object.prototype.hasOwnProperty.call(req.body, 'owner') ||
      Object.prototype.hasOwnProperty.call(req.body, 'qrCodeId')
    ) {
      return sendError(
        res,
        403,
        'Business ownership and QR Code ID cannot be changed'
      )
    }

    // ONLY ADMIN CAN CHANGE BUSINESS ACTIVATION
    if (
      req.user.role === 'owner' &&
      Object.prototype.hasOwnProperty.call(req.body, 'isActive')
    ) {
      return sendError(
        res,
        403,
        'Only admin can change business activation status'
      )
    }

    // REJECT UNKNOWN FIELDS
    const allowedRequestFields =
      req.user.role === 'admin'
        ? [...editableFields, 'isActive']
        : editableFields

    const invalidFields = Object.keys(req.body).filter(
      (field) => !allowedRequestFields.includes(field)
    )

    if (invalidFields.length > 0) {
      return sendError(
        res,
        400,
        `Unsupported fields: ${invalidFields.join(', ')}`
      )
    }

    // VALIDATE AND UPDATE ALLOWED FIELDS
    for (const field of editableFields) {
      if (req.body[field] === undefined) continue

      const value = req.body[field]

      if (typeof value !== 'string') {
        return sendError(res, 400, `Invalid value for ${field}`)
      }

      const cleanedValue = value.trim()

      if (
        ['name', 'whatsappNumber', 'address', 'city'].includes(field) &&
        !cleanedValue
      ) {
        return sendError(res, 400, `${field} is required`)
      }

      if (field === 'name' && cleanedValue.length > 120) {
        return sendError(
          res,
          400,
          'Business name cannot exceed 120 characters'
        )
      }

      if (field === 'description' && cleanedValue.length > 500) {
        return sendError(
          res,
          400,
          'Description cannot exceed 500 characters'
        )
      }

      if (field === 'category' && !allowedCategories.includes(cleanedValue)) {
        return sendError(res, 400, 'Invalid business category')
      }

      if (field === 'email' && cleanedValue) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if (!emailRegex.test(cleanedValue)) {
          return sendError(res, 400, 'Please enter a valid business email')
        }
      }

      business[field] =
        field === 'email'
          ? cleanedValue.toLowerCase()
          : cleanedValue
    }

    if (req.user.role === 'admin' && req.body.isActive !== undefined) {
      if (typeof req.body.isActive !== 'boolean') {
        return sendError(res, 400, 'Invalid business activation status')
      }

      business.isActive = req.body.isActive
    }

    // OWNER AND QR CODE ID ARE NEVER MODIFIED
    await business.save()

    const updatedBusiness = await Business.findById(business._id)
      .populate('owner', 'name email isActive approvalStatus')

    return res.status(200).json({
      success: true,
      message: 'Business updated successfully',
      business: updatedBusiness,
    })
  } catch (error) {
    console.error('UPDATE BUSINESS ERROR:', error)

    if (error.name === 'ValidationError') {
      return sendError(res, 400, error.message)
    }

    return sendError(res, 500, 'Business update failed')
  }
}

// ADMIN: DELETE BUSINESS
export const deleteBusiness = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return sendError(res, 403, 'Admin access required')
    }

    const business = await Business.findByIdAndDelete(req.params.id)

    if (!business) {
      return sendError(res, 404, 'Business not found')
    }

    return res.status(200).json({
      success: true,
      message: 'Business deleted successfully',
    })
  } catch (error) {
    console.error('DELETE BUSINESS ERROR:', error)
    return sendError(res, 500, 'Business deletion failed')
  }
}
