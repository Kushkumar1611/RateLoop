
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Star,
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const Login = () => {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    email: '',
    password: '',
  })

  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const user = await login(form)

      if (user.role === 'admin') {
        navigate('/admin/home', { replace: true })
      } else if (user.role === 'owner') {
        navigate('/owner/home', { replace: true })
      } else {
        setError('Your account role is not recognized.')
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Login failed. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-5 py-12">

      {/* Background decoration */}
      <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl" />
      <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-violet-200/40 blur-3xl" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-indigo-100 lg:grid-cols-2">

        {/* Left panel */}
        <div className="hidden flex-col justify-between bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 p-12 text-white lg:flex">
          <Link to="/" className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-white/15">
              <Star size={24} fill="currentColor" />
            </div>
            <span className="text-2xl font-extrabold">
              RateLoop
            </span>
          </Link>

          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-200">
              Welcome back
            </p>

            <h1 className="mt-5 text-4xl font-black leading-tight">
              Turn customer feedback into business growth.
            </h1>

            <p className="mt-6 leading-8 text-indigo-100">
              Manage your business, collect customer reviews,
              generate QR codes and understand your customer experience
              from one simple workspace.
            </p>

            <div className="mt-10 flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-4">
              <ShieldCheck size={25} />
              <div>
                <p className="font-semibold">Your workspace, protected</p>
                <p className="mt-1 text-sm text-indigo-100">
                  Secure role-based account access
                </p>
              </div>
            </div>
          </div>

          <p className="text-sm text-indigo-200">
            © {new Date().getFullYear()} RateLoop
          </p>
        </div>

        {/* Login form */}
        <div className="p-7 sm:p-12">
          <Link to="/" className="mb-10 inline-flex items-center gap-2 font-bold text-indigo-600 lg:hidden">
            <Star size={22} fill="currentColor" />
            RateLoop
          </Link>

          <div className="mb-9">
            <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">
              Account access
            </p>

            <h2 className="mt-3 text-3xl font-black text-slate-900">
              Sign in to RateLoop
            </h2>

            <p className="mt-2 text-slate-500">
              Welcome back! Enter your account details below.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Password
              </label>

              <div className="relative">
                <Lock
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                  placeholder="Enter your password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-4 font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
              {!submitting && <ArrowRight size={19} />}
            </button>

          </form>

          <div className="my-7 border-t border-slate-100" />

          <p className="text-center text-sm text-slate-500">
            New business owner?{' '}
            <Link
              to="/register"
              className="font-bold text-indigo-600 hover:text-indigo-700"
            >
              Create your account
            </Link>
          </p>

          <p className="mt-8 text-center text-xs text-slate-400">
            By signing in, you agree to use RateLoop responsibly.
          </p>
        </div>

      </div>
    </div>
  )
}

export default Login
