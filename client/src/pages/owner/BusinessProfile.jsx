
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Save,
  Store,
  Building2,
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  FileText,
  Tag,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  ShieldCheck,
  LayoutDashboard,
} from 'lucide-react'

import api from '../../services/api'

const initialForm = {
  name: '',
  category: 'Other',
  email: '',
  phone: '',
  whatsappNumber: '',
  address: '',
  city: '',
  state: 'Gujarat',
  description: '',
}

const categories = [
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

const BusinessProfile = () => {
  const navigate = useNavigate()

  const [form, setForm] = useState(initialForm)
  const [businessId, setBusinessId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const fetchBusiness = async () => {
      try {
        const response = await api.get('/business/me')

        const business =
          response.data.business ||
          response.data.data?.business

        if (business) {
          setBusinessId(business._id)

          setForm({
            ...initialForm,
            ...business,
          })
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load business profile.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchBusiness()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    setError('')
    setSuccess('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const payload = { ...form }

      delete payload._id
      delete payload.owner
      delete payload.qrCodeId
      delete payload.isActive
      delete payload.createdAt
      delete payload.updatedAt
      delete payload.__v

      if (businessId) {
        await api.put(`/business/${businessId}`, payload)
        setSuccess('Your business profile has been updated successfully!')
      } else {
        const response = await api.post('/business', payload)

        const createdBusiness =
          response.data.business ||
          response.data.data?.business

        if (createdBusiness?._id) {
          setBusinessId(createdBusiness._id)
        }

        setSuccess('Your business profile has been created successfully!')
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save business profile.'
      )
    } finally {
      setSaving(false)
    }
  }

  const fields = [
    {
      name: 'name',
      label: 'Business Name',
      placeholder: 'Enter your business name',
      required: true,
      icon: Store,
    },
    {
      name: 'email',
      label: 'Business Email',
      placeholder: 'business@example.com',
      type: 'email',
      icon: Mail,
    },
    {
      name: 'phone',
      label: 'Contact Number',
      placeholder: 'Enter contact number',
      icon: Phone,
    },
    {
      name: 'whatsappNumber',
      label: 'WhatsApp Number',
      placeholder: '919876543210',
      required: true,
      icon: MessageCircle,
      description: 'Include country code, without + or spaces.',
    },
    {
      name: 'address',
      label: 'Business Address',
      placeholder: 'Enter complete business address',
      required: true,
      icon: MapPin,
    },
    {
      name: 'city',
      label: 'City',
      placeholder: 'Enter city',
      required: true,
      icon: Building2,
    },
    {
      name: 'state',
      label: 'State',
      placeholder: 'Enter state',
      required: true,
      icon: MapPin,
    },
  ]

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50">
        <div className="text-center">
          <RefreshCw
            size={32}
            className="mx-auto animate-spin text-indigo-600"
          />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading your business profile...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1300px] items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              to="/owner/home"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-100"
              aria-label="Back to owner dashboard"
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
                Owner / Business Profile
              </p>
            </div>
          </div>

          <Link
            to="/owner/reviews"
            className="hidden items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-600 sm:inline-flex"
          >
            <FileText size={17} />
            My Reviews
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1300px] px-5 py-7 sm:px-8 sm:py-10">
        {/* Page Heading */}
        <section className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600">
            <ShieldCheck size={14} />
            BUSINESS OWNER PORTAL
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Business Profile
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Manage your business details and customer contact information.
          </p>
        </section>

        {/* Profile Banner */}
        <section className="relative mb-7 overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-xl shadow-indigo-200 sm:p-8">
          <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15">
              <Store size={32} />
            </div>

            <div>
              <p className="text-sm font-medium text-indigo-100">
                {businessId ? 'Your registered business' : 'Get started with RateLoop'}
              </p>

              <h2 className="mt-1 text-2xl font-extrabold">
                {form.name || 'Set Up Your Business'}
              </h2>

              <p className="mt-2 text-sm text-indigo-100">
                {form.category || 'Choose a business category'}
                {form.city ? ` · ${form.city}` : ''}
              </p>
            </div>

            <div className="sm:ml-auto">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold">
                <CheckCircle size={14} />
                {businessId ? 'Profile Management' : 'New Business Setup'}
              </span>
            </div>
          </div>

          <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full border-[35px] border-white/10" />
          <div className="absolute -bottom-28 right-32 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        </section>

        {/* Alerts */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle size={19} className="mt-0.5 shrink-0" />
            <p>{success}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 p-6 sm:px-8">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Building2 size={22} />
              </div>

              <div>
                <h2 className="font-extrabold text-slate-900">
                  Basic Information
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Your business name and contact details
                </p>
              </div>
            </div>

            <div className="grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
              {fields.map((field) => {
                const Icon = field.icon

                return (
                  <div
                    key={field.name}
                    className={field.name === 'address' ? 'sm:col-span-2' : ''}
                  >
                    <label
                      htmlFor={field.name}
                      className="mb-2 block text-sm font-bold text-slate-700"
                    >
                      {field.label}
                      {field.required && (
                        <span className="ml-1 text-red-500">*</span>
                      )}
                    </label>

                    <div className="relative">
                      <Icon
                        size={17}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        id={field.name}
                        name={field.name}
                        type={field.type || 'text'}
                        value={form[field.name] || ''}
                        onChange={handleChange}
                        placeholder={field.placeholder}
                        required={field.required}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                      />
                    </div>

                    {field.description && (
                      <p className="mt-2 text-xs text-slate-400">
                        {field.description}
                      </p>
                    )}
                  </div>
                )
              })}

              {/* Category */}
              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Business Category
                </label>

                <div className="relative">
                  <Tag
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <select
                    id="category"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </section>

          {/* Description */}
          <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 p-6 sm:px-8">
              <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                <FileText size={22} />
              </div>

              <div>
                <h2 className="font-extrabold text-slate-900">
                  Business Description
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Tell customers about your business
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <textarea
                id="description"
                name="description"
                value={form.description || ''}
                onChange={handleChange}
                rows={5}
                maxLength={500}
                placeholder="Describe your services, experience, and what makes your business special..."
                className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
              />

              <div className="mt-2 flex justify-end">
                <p className="text-xs text-slate-400">
                  {(form.description || '').length}/500 characters
                </p>
              </div>
            </div>
          </section>

          {/* WhatsApp Information */}
          <section className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
                <MessageCircle size={23} />
              </div>

              <div>
                <h2 className="font-extrabold text-slate-900">
                  WhatsApp Review Notifications
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Your WhatsApp number is used to prepare customer review
                  messages through normal WhatsApp Click-to-Chat. Customers
                  must open WhatsApp and manually send the message.
                </p>

                <p className="mt-2 text-xs font-semibold text-emerald-700">
                  No Meta WhatsApp Cloud API is required.
                </p>
              </div>
            </div>
          </section>

          {/* Submit */}
          <div className="flex flex-col-reverse justify-between gap-4 sm:flex-row sm:items-center">
            <Link
              to="/owner/home"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
            >
              <ArrowLeft size={17} />
              Back to Dashboard
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3.5 font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <RefreshCw size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}

              {saving
                ? 'Saving Profile...'
                : businessId
                  ? 'Save Business Changes'
                  : 'Create Business Profile'}
            </button>
          </div>
        </form>

        <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} RateLoop. All rights reserved.
        </footer>
      </main>
    </div>
  )
}

export default BusinessProfile
