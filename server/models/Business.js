
import mongoose from 'mongoose'

const businessSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    category: {
      type: String,
      required: true,
      enum: [
        'Restaurant',
        'Salon',
        'Hotel',
        'Healthcare',
        'Retail',
        'Automobile',
        'Education',
        'IT',
        'Other',
      ],
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
    },

    phone: {
      type: String,
      trim: true,
    },

    whatsappNumber: {
      type: String,
      required: true,
      trim: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    state: {
      type: String,
      default: 'Gujarat',
      trim: true,
    },

    description: {
      type: String,
      maxlength: 500,
      default: '',
    },

    qrCodeId: {
      type: String,
      required: true,
      unique: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
)

const Business = mongoose.model('Business', businessSchema)

export default Business
