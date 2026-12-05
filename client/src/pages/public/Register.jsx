
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Star,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  MessageCircle,
  QrCode,
  AlertCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'

const Register = () => {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  })

  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [registrationSuccess, setRegistrationSuccess] = useState(false)

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.name.trim().length < 2) {
      setError('Please enter your full name.')
      return
    }

    if (form.password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    setSubmitting(true)

    try {
      await register({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
      })

      // Registration completed. Owner must wait for admin approval.
      setRegistrationSuccess(true)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Registration failed. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">

      {/* Left information panel */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 p-12 text-white lg:flex lg:flex-col lg:justify-between">

        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-violet-300/20 blur-3xl" />

        <Link to="/" className="relative z-10 flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15">
            <Star size={26} fill="currentColor" />
          </div>
          <span className="text-3xl font-black">
            Rate<span className="text-indigo-200">Loop</span>
          </span>
        </Link>

        <div className="relative z-10 max-w-lg">
          <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold">
            Your business, better feedback
          </span>

          <h1 className="mt-8 text-5xl font-black leading-tight">
            Turn customer feedback into business growth.
          </h1>

          <p className="mt-6 text-lg leading-8 text-indigo-100">
            Create your business account, generate your QR code
            and start collecting valuable customer reviews.
          </p>

          <div className="mt-10 space-y-5">
            {[
              [QrCode, 'QR Code Feedback', 'Customers can scan and submit reviews.'],
              [MessageCircle, 'WhatsApp Ready', 'Prepare feedback messages for WhatsApp.'],
              [ShieldCheck, 'Simple Dashboard', 'Manage your reviews in one place.'],
            ].map(([Icon, title, description]) => (
              <div key={title} className="flex items-center gap-4">
                <div className="rounded-xl bg-white/15 p-3">
                  <Icon size={23} />
                </div>
                <div>
                  <p className="font-bold">{title}</p>
                  <p className="mt-1 text-sm text-indigo-100">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-sm text-indigo-200">
          © {new Date().getFullYear()} RateLoop. All rights reserved.
        </p>
      </div>

      {/* Registration section */}
      <div className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10">

        <div className="w-full max-w-md">

          <Link to="/" className="mb-9 flex items-center justify-center gap-2 lg:hidden">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white">
              <Star size={22} fill="currentColor" />
            </div>
            <span className="text-2xl font-black">
              Rate<span className="text-indigo-600">Loop</span>
            </span>
          </Link>

          {registrationSuccess ? (
            /* Registration success / approval pending */
            <div className="text-center">

              <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-amber-100 text-amber-600">
                <Clock size={40} />
              </div>

              <p className="mt-7 text-sm font-bold uppercase tracking-widest text-indigo-600">
                Registration completed
              </p>

              <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                Waiting for approval
              </h2>

              <p className="mt-4 leading-7 text-slate-500">
                Your RateLoop owner account has been created successfully.
                An administrator must review and approve your account
                before you can log in.
              </p>

              <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-left">
                <div className="flex items-center gap-3">
                  <Clock className="shrink-0 text-amber-600" size={22} />
                  <p className="font-bold text-amber-900">
                    Account status: Pending approval
                  </p>
                </div>

                <p className="mt-3 text-sm leading-6 text-amber-800">
                  Once the administrator approves your account,
                  you can log in and create your business profile.
                  Your QR code will become available after your
                  business is created.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate('/login', { replace: true })}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-4 font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
              >
                Go to Login
                <ArrowRight size={19} />
              </button>

              <p className="mt-6 text-sm text-slate-500">
                Already approved?{' '}
                <Link
                  to="/login"
                  className="font-bold text-indigo-600 hover:text-indigo-700"
                >
                  Login here
                </Link>
              </p>

            </div>
          ) : (
            /* Registration form */
            <>
              <div className="mb-8">
                <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">
                  Get started today
                </p>

                <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                  Create your account
                </h2>

                <p className="mt-3 text-slate-500">
                  Join RateLoop and start understanding your customers.
                </p>
              </div>

              {error && (
                <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                  <AlertCircle size={19} className="mt-0.5 shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">

                {/* Full name */}
                <div>
                  <label htmlFor="name" className="mb-2 block text-sm font-semibold text-slate-700">
                    Full name
                  </label>

                  <div className="relative">
                    <User size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      autoComplete="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">
                    Email address
                  </label>

                  <div className="relative">
                    <Mail size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-700">
                    Password
                  </label>

                  <div className="relative">
                    <Lock size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />

                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Minimum 8 characters"
                      className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-12 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600"
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>

                  <p className="mt-2 text-xs text-slate-400">
                    Use at least 8 characters.
                  </p>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-4 font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    'Creating account...'
                  ) : (
                    <>
                      Create Account
                      <ArrowRight size={19} />
                    </>
                  )}
                </button>

              </form>

              <div className="my-7 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-xs font-medium text-slate-400">
                  ALREADY HAVE AN ACCOUNT?
                </span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              <p className="text-center text-sm text-slate-600">
                Already registered?{' '}
                <Link to="/login" className="font-bold text-indigo-600 hover:text-indigo-700">
                  Login here
                </Link>
              </p>

              <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
                <CheckCircle2 size={15} className="text-green-500" />
                Your account is protected by RateLoop authentication.
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  )
}

export default Register
