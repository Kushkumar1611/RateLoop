
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import User from '../models/User.js'

dotenv.config()

const createAdmin = async () => {
  try {
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } =
      process.env

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error('Admin environment variables missing')
    }

    if (ADMIN_PASSWORD.length < 12 || ADMIN_PASSWORD.length > 72) {
      throw new Error('Admin password must be 12–72 characters')
    }

    await mongoose.connect(process.env.MONGO_URI)

    const email = ADMIN_EMAIL.trim().toLowerCase()

    const existing = await User.findOne({ email })

    if (existing) {
      throw new Error('This email already has an account')
    }

    const password = await bcrypt.hash(ADMIN_PASSWORD, 12)

    await User.create({
      name: ADMIN_NAME,
      email,
      password,
      role: 'admin',
    })

    console.log('Super Admin created successfully')
  } catch (error) {
    console.error('Admin setup failed:', error.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

createAdmin()
