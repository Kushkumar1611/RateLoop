
import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },

    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      minlength: [2, 'Customer name must be at least 2 characters'],
      maxlength: 80,
    },

    customerPhone: {
      type: String,
      trim: true,
      maxlength: 20,
      default: '',
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    service: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },

    comment: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },

    status: {
      type: String,
      enum: ['visible', 'hidden'],
      default: 'visible',
    },

    moderatedAt: {
      type: Date,
      default: null,
    },

    moderatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
)

const Review = mongoose.model('Review', reviewSchema)

export default Review
