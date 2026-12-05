
import mongoose from 'mongoose'
import User from '../models/User.js'
import Business from '../models/Business.js'

// GET ALL PENDING OWNERS
export const getPendingOwners = async (req, res) => {
  try {
    const owners = await User.find({
      role: 'owner',
      approvalStatus: { $in: ['pending', null] },
    })
      .select('name email approvalStatus isActive createdAt')
      .sort({ createdAt: -1 })
      .lean()

    return res.status(200).json({
      success: true,
      total: owners.length,
      owners,
    })
  } catch (error) {
    console.error('GET PENDING OWNERS ERROR:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch pending owners',
    })
  }
}

// GET ALL OWNERS WITH BUSINESS DETAILS
export const getAllOwners = async (req, res) => {
  try {
    const owners = await User.find({
      role: 'owner',
    })
      .select(
        'name email approvalStatus isActive createdAt approvedAt'
      )
      .sort({ createdAt: -1 })
      .lean()

    const ownerIds = owners.map((owner) => owner._id)

    const businesses = await Business.find({
      owner: { $in: ownerIds },
    })
      .select(
        'owner name category city whatsappNumber isActive qrCodeId'
      )
      .lean()

    const businessMap = new Map()

    businesses.forEach((business) => {
      businessMap.set(
        business.owner.toString(),
        business
      )
    })

    const ownersWithBusinesses = owners.map((owner) => ({
      ...owner,
      business:
        businessMap.get(owner._id.toString()) || null,
    }))

    return res.status(200).json({
      success: true,
      total: ownersWithBusinesses.length,
      owners: ownersWithBusinesses,
    })
  } catch (error) {
    console.error('GET ALL OWNERS ERROR:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch owners',
    })
  }
}

// APPROVE OR REJECT OWNER
export const updateOwnerApproval = async (req, res) => {
  try {
    const { id } = req.params
    const { approvalStatus } = req.body

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid owner ID',
      })
    }

    if (!['approved', 'rejected'].includes(approvalStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Approval status must be approved or rejected',
      })
    }

    const owner = await User.findOne({
      _id: id,
      role: 'owner',
    })

    if (!owner) {
      return res.status(404).json({
        success: false,
        message: 'Owner account not found',
      })
    }

    owner.approvalStatus = approvalStatus

    if (approvalStatus === 'approved') {
      owner.approvedAt = new Date()
      owner.approvedBy = req.user._id
    } else {
      owner.approvedAt = null
      owner.approvedBy = null
    }

    await owner.save()

    return res.status(200).json({
      success: true,
      message:
        approvalStatus === 'approved'
          ? 'Owner approved successfully'
          : 'Owner rejected successfully',
      owner: {
        id: owner._id,
        name: owner.name,
        email: owner.email,
        approvalStatus: owner.approvalStatus,
        isActive: owner.isActive,
        approvedAt: owner.approvedAt,
      },
    })
  } catch (error) {
    console.error('UPDATE OWNER APPROVAL ERROR:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to update owner approval',
    })
  }
}

// ACTIVATE OR DEACTIVATE OWNER
export const updateOwnerStatus = async (req, res) => {
  try {
    const { id } = req.params
    const { isActive } = req.body

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid owner ID',
      })
    }

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isActive must be true or false',
      })
    }

    const owner = await User.findOne({
      _id: id,
      role: 'owner',
    })

    if (!owner) {
      return res.status(404).json({
        success: false,
        message: 'Owner account not found',
      })
    }

    owner.isActive = isActive
    await owner.save()

    return res.status(200).json({
      success: true,
      message: isActive
        ? 'Owner activated successfully'
        : 'Owner deactivated successfully. Their QR code can no longer accept reviews.',
      owner: {
        id: owner._id,
        name: owner.name,
        email: owner.email,
        approvalStatus: owner.approvalStatus,
        isActive: owner.isActive,
      },
    })
  } catch (error) {
    console.error('UPDATE OWNER STATUS ERROR:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to update owner status',
    })
  }
}
