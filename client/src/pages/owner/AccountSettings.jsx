
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  Save,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  LayoutDashboard,
  Store,
  KeyRound,
} from 'lucide-react'

import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

const AccountSettings = () => {
  const { user, updateUser } = useAuth()

  const [profile, setProfile] = useState({
    name: '',
    email: '',
    role: '',
    isActive: true,
    approvalStatus: '',
  })

  const [profileLoading, setProfileLoading] = useState(true)
  const [profileSaving, setProfileSaving] = useState(false)

  const [profileError, setProfileError] = useState('')
  const [profileSuccess, setProfileSuccess] = useState('')

  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')

  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  useEffect(() => {
    let cancelled = false

    const loadProfile = async () => {
      try {
        setProfileLoading(true)
        setProfileError('')

        const response = await api.get('/auth/profile')
        const account = response.data.user

        if (cancelled) return

        setProfile({
          name: account.name || '',
          email: account.email || '',
          role: account.role || '',
          isActive: account.isActive,
          approvalStatus: account.approvalStatus || '',
        })
      } catch (err) {
        if (!cancelled) {
          setProfileError(
            err.response?.data?.message ||
            'Unable to load account details.'
          )
        }
      } finally {
        if (!cancelled) setProfileLoading(false)
      }
    }

    loadProfile()

    return () => {
      cancelled = true
    }
  }, [])

  const handleProfileChange = (e) => {
    const { name, value } = e.target

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleProfileSubmit = async (e) => {
    e.preventDefault()

    setProfileError('')
    setProfileSuccess('')

    const name = profile.name.trim()
    const email = profile.email.trim().toLowerCase()

    if (name.length < 2 || name.length > 80) {
      setProfileError('Name must be between 2 and 80 characters.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setProfileError('Please enter a valid email address.')
      return
    }

    try {
      setProfileSaving(true)

      const response = await api.put('/auth/profile', {
        name,
        email,
      })

      const updatedUser = response.data.user

      setProfile((prev) => ({
        ...prev,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        isActive: updatedUser.isActive,
        approvalStatus: updatedUser.approvalStatus,
      }))

      updateUser(updatedUser)

      setProfileSuccess(
        response.data.message || 'Account profile updated successfully.'
      )
    } catch (err) {
      setProfileError(
        err.response?.data?.message ||
        'Unable to update account profile.'
      )
    } finally {
      setProfileSaving(false)
    }
  }

  const handlePasswordChange = (e) => {
    const { name, value } = e.target

    setPasswords((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()

    setPasswordError('')
    setPasswordSuccess('')

    if (
      !passwords.currentPassword ||
      !passwords.newPassword ||
      !passwords.confirmPassword
    ) {
      setPasswordError('All password fields are required.')
      return
    }

    if (passwords.newPassword.length < 8 ||
        passwords.newPassword.length > 72) {
      setPasswordError('New password must be 8–72 characters.')
      return
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError('New password and confirmation do not match.')
      return
    }

    if (passwords.currentPassword === passwords.newPassword) {
      setPasswordError('New password must be different from current password.')
      return
    }

    try {
      setPasswordSaving(true)

      const response = await api.patch('/auth/change-password', passwords)

      setPasswordSuccess(
        response.data.message ||
        'Password changed successfully. Please log in again.'
      )

      setPasswords({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })
    } catch (err) {
      setPasswordError(
        err.response?.data?.message ||
        'Unable to change password.'
      )
    } finally {
      setPasswordSaving(false)
    }
  }

  const statusLabel = !profile.isActive
    ? 'Inactive'
    : profile.approvalStatus === 'approved'
      ? 'Approved'
      : profile.approvalStatus === 'pending'
        ? 'Pending Approval'
        : profile.approvalStatus === 'rejected'
          ? 'Rejected'
          : 'Active'

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50'

  const passwordField = (
    label,
    name,
    value,
    visible,
    toggleVisibility
  ) => (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <div className="relative">
        <input
          type={visible ? 'text' : 'password'}
          name={name}
          value={value}
          onChange={handlePasswordChange}
          className={`${inputClass} pr-12`}
          autoComplete="new-password"
          required
        />

        <button
          type="button"
          onClick={toggleVisibility}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600"
          aria-label={`Toggle ${label} visibility`}
        >
          {visible ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
    </div>
  )

  if (profileLoading) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50">
        <div className="text-center">
          <RefreshCw
            size={32}
            className="mx-auto animate-spin text-indigo-600"
          />
          <p className="mt-4 text-sm text-slate-500">
            Loading account settings...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              to="/owner/home"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-100"
            >
              <ArrowLeft size={19} />
            </Link>

            <div>
              <Link
                to="/owner/home"
                className="text-lg font-extrabold text-indigo-600"
              >
                RateLoop<span className="text-slate-900">.</span>
              </Link>
              <p className="text-xs text-slate-400">
                Owner / Account Settings
              </p>
            </div>
          </div>

          <Link
            to="/owner/home"
            className="hidden items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 sm:flex"
          >
            <LayoutDashboard size={17} />
            Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-7 px-5 py-8 sm:px-8 sm:py-10">
        {/* Heading */}
        <section>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600">
            <ShieldCheck size={14} />
            BUSINESS OWNER PORTAL
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Account Settings
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your personal account information and security.
          </p>
        </section>

        {/* Account Status */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <User size={27} />
            </div>

            <div>
              <h2 className="font-extrabold text-slate-900">
                {profile.name || user?.name || 'Business Owner'}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {profile.email || user?.email}
              </p>
            </div>
          </div>

          <span className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-xs font-bold ${
            profile.isActive && profile.approvalStatus === 'approved'
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-amber-50 text-amber-700'
          }`}>
            <CheckCircle size={14} />
            {statusLabel}
          </span>
        </section>

        {/* Profile Form */}
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <User size={22} />
            </div>

            <div>
              <h2 className="font-extrabold text-slate-900">
                Personal Information
              </h2>
              <p className="text-xs text-slate-500">
                Update your owner account details.
              </p>
            </div>
          </div>

          {profileError && (
            <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {profileError}
            </div>
          )}

          {profileSuccess && (
            <div className="mb-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
              <CheckCircle size={18} className="mt-0.5 shrink-0" />
              {profileSuccess}
            </div>
          )}

          <form onSubmit={handleProfileSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Owner Name
              </label>

              <div className="relative">
                <User
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleProfileChange}
                  minLength={2}
                  maxLength={80}
                  className={`${inputClass} pl-10`}
                  placeholder="Enter your name"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleProfileChange}
                  className={`${inputClass} pl-10`}
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={profileSaving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {profileSaving ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              {profileSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </section>

        {/* Password Form */}
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <Lock size={22} />
            </div>

            <div>
              <h2 className="font-extrabold text-slate-900">
                Change Password
              </h2>
              <p className="text-xs text-slate-500">
                Protect your account with a strong password.
              </p>
            </div>
          </div>

          {passwordError && (
            <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {passwordError}
            </div>
          )}

          {passwordSuccess && (
            <div className="mb-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
              <CheckCircle size={18} className="mt-0.5 shrink-0" />
              {passwordSuccess}
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="space-y-5">
            {passwordField(
              'Current Password',
              'currentPassword',
              passwords.currentPassword,
              showCurrentPassword,
              () => setShowCurrentPassword((value) => !value)
            )}

            {passwordField(
              'New Password',
              'newPassword',
              passwords.newPassword,
              showNewPassword,
              () => setShowNewPassword((value) => !value)
            )}

            {passwordField(
              'Confirm New Password',
              'confirmPassword',
              passwords.confirmPassword,
              showConfirmPassword,
              () => setShowConfirmPassword((value) => !value)
            )}

            <p className="text-xs text-slate-400">
              Password must contain between 8 and 72 characters.
            </p>

            <button
              type="submit"
              disabled={passwordSaving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {passwordSaving ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <KeyRound size={17} />
              )}
              {passwordSaving ? 'Updating...' : 'Change Password'}
            </button>
          </form>
        </section>

        {/* Security Notice */}
        <section className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck
              size={22}
              className="mt-0.5 shrink-0 text-emerald-700"
            />
            <div>
              <h3 className="font-bold text-emerald-900">
                Account Security
              </h3>
              <p className="mt-2 text-sm leading-6 text-emerald-800">
                Your password is securely hashed on the server.
                Your account role, approval status and activation
                status cannot be changed from this page.
              </p>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 py-6 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} RateLoop. All rights reserved.
          </p>

          <Link
            to="/owner/home"
            className="inline-flex items-center gap-2 font-semibold text-indigo-600 hover:text-indigo-800"
          >
            <LayoutDashboard size={15} />
            Owner Dashboard
          </Link>
        </footer>
      </main>
    </div>
  )
}

export default AccountSettings
