
import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import mongoose from 'mongoose'

import connectDB from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import businessRoutes from './routes/businessRoutes.js'
import reviewRoutes from './routes/reviewRoutes.js'
import adminRoutes from './routes/adminRoutes.js'

dotenv.config()

// 1. Validate required environment variables
const requiredEnv = ['JWT_SECRET', 'MONGO_URI']

for (const key of requiredEnv) {
  if (!process.env[key]) {
    throw new Error(`Required environment variable is missing: ${key}`)
  }
}

const isProduction = process.env.NODE_ENV === 'production'

if (isProduction && !process.env.CLIENT_URL) {
  throw new Error('CLIENT_URL is required in production')
}

const app = express()

// Configure only when deployed behind one trusted proxy.
// Adjust this value if your hosting setup uses a different proxy chain.
if (isProduction) {
  app.set('trust proxy', 1)
}

// 2. Security headers
app.use(helmet())

// 3. CORS configuration
const allowedOrigins = [
  process.env.CLIENT_URL,
  ...(!isProduction ? ['http://localhost:5173'] : []),
].filter(Boolean)

app.use(
  cors({
    origin: (origin, callback) => {
      // Permit requests without Origin, such as server-side scripts.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }

      return callback(new Error('Not allowed by CORS'))
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

// 4. Request body parsing
app.use(express.json({ limit: '100kb' }))
app.use(express.urlencoded({ extended: true, limit: '100kb' }))

// 5. Global API rate limiter
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many requests. Please try again later.',
    },
  })
)

// 6. API routes
app.use('/api/auth', authRoutes)
app.use('/api/business', businessRoutes)
app.use('/api/reviews', reviewRoutes)
app.use('/api/admin', adminRoutes)

// 7. Health check
app.get('/api/health', (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1

  res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    message: databaseConnected
      ? 'RateLoop API is running!'
      : 'RateLoop API is running, but database is disconnected.',
    database: databaseConnected ? 'Connected' : 'Disconnected',
  })
})

// 8. Unknown API routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found.',
  })
})

// 9. Centralized error handler
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error)
  }

  // Avoid exposing internal server details to clients.
  const statusCode = error.status || error.statusCode || 500

  if (error.message === 'Not allowed by CORS') {
    return res.status(403).json({
      success: false,
      message: 'Origin not allowed.',
    })
  }

  console.error('API Error:', error.message)

  res.status(statusCode >= 400 && statusCode < 600 ? statusCode : 500).json({
    success: false,
    message:
      statusCode >= 400 && statusCode < 500
        ? error.message
        : 'Internal server error.',
  })
})

// 10. Start server only after database connection
const PORT = process.env.PORT || 5000

const startServer = async () => {
  try {
    await connectDB()

    const server = app.listen(PORT, () => {
      console.log(`RateLoop Server running on port ${PORT}`)
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`)
    })

    server.on('error', (error) => {
      console.error('Server error:', error.message)
      process.exit(1)
    })
  } catch (error) {
    console.error('Server startup failed:', error.message)
    process.exit(1)
  }
}

startServer()
