import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Store,
  RefreshCw,
  Search,
  CheckCircle,
  XCircle,
  Building2,
  MapPin,
  Phone,
  User,
  Filter,
  ShieldCheck,
  LayoutDashboard,
  MessageSquare,
  Power,
  Eye,
  X,
  Copy,
  ExternalLink,
  QrCode,
  Calendar,
  Pencil,
} from 'lucide-react'
import api from '../../services/api'

const BUSINESS_CATEGORIES = [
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

const EMPTY_EDIT_FORM = {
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

const BusinessManagement = () => {
  const [businesses, setBusinesses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [updatingId, setUpdatingId] = useState(null)
  const [selectedBusiness, setSelectedBusiness] = useState(null)
  const [copyMessage, setCopyMessage] = useState('')

  // Edit business state
  const [editingBusiness, setEditingBusiness] = useState(null)
  const [editForm, setEditForm] = useState(EMPTY_EDIT_FORM)
  const [savingEdit, setSavingEdit] = useState(false)
  const [editError, setEditError] = useState('')
  const [editSuccess, setEditSuccess] = useState('')

  // FETCH BUSINESSES
  const fetchBusinesses = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/business')
      const businessList =
        response.data.businesses || response.data.data?.businesses || []
      setBusinesses(businessList)
    } catch (err) {
      console.error('FETCH BUSINESSES ERROR:', err)
      setError(err.response?.data?.message || 'Unable to fetch businesses')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBusinesses()
  }, [])

  // ACTIVATE / DEACTIVATE BUSINESS
  const toggleStatus = async (business) => {
    const action = business.isActive ? 'deactivate' : 'activate'
    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${business.name}?`
    )

    if (!confirmed) return

    setUpdatingId(business._id)
    setError('')

    try {
      const response = await api.put(`/business/${business._id}`, {
        isActive: !business.isActive,
      })

      const updatedBusiness =
        response.data.business || response.data.data?.business || {}

      setBusinesses((previous) =>
        previous.map((item) =>
          item._id === business._id
            ? {
                ...item,
                ...updatedBusiness,
                isActive:
                  typeof updatedBusiness.isActive === 'boolean'
                    ? updatedBusiness.isActive
                    : !business.isActive,
                owner: updatedBusiness.owner || item.owner,
              }
            : item
        )
      )

      setSelectedBusiness((previous) =>
        previous?._id === business._id
          ? {
              ...previous,
              ...updatedBusiness,
              isActive:
                typeof updatedBusiness.isActive === 'boolean'
                  ? updatedBusiness.isActive
                  : !business.isActive,
              owner: updatedBusiness.owner || previous.owner,
            }
          : previous
      )
    } catch (err) {
      console.error('UPDATE BUSINESS ERROR:', err)
      setError(
        err.response?.data?.message || 'Unable to update business status'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  // OPEN EDIT BUSINESS MODAL
  const openEditBusiness = (business) => {
    setEditingBusiness(business)
    setEditError('')
    setEditSuccess('')
    setEditForm({
      name: business.name || '',
      category: business.category || 'Other',
      email: business.email || '',
      phone: business.phone || '',
      whatsappNumber: business.whatsappNumber || '',
      address: business.address || '',
      city: business.city || '',
      state: business.state || 'Gujarat',
      description: business.description || '',
    })
  }

  // HANDLE EDIT FORM INPUTS
  const handleEditChange = (event) => {
    const { name, value } = event.target
    setEditForm((previous) => ({ ...previous, [name]: value }))
  }

  // SAVE BUSINESS CHANGES
  const saveBusinessChanges = async (event) => {
    event.preventDefault()
    setEditError('')
    setEditSuccess('')

    if (
      !editForm.name.trim() ||
      !editForm.whatsappNumber.trim() ||
      !editForm.address.trim() ||
      !editForm.city.trim()
    ) {
      setEditError(
        'Business name, WhatsApp number, address and city are required.'
      )
      return
    }

    if (editForm.name.trim().length > 120) {
      setEditError('Business name cannot exceed 120 characters.')
      return
    }

    if (editForm.description.length > 500) {
      setEditError('Description cannot exceed 500 characters.')
      return
    }

    if (!BUSINESS_CATEGORIES.includes(editForm.category)) {
      setEditError('Please select a valid business category.')
      return
    }

    if (editForm.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(editForm.email.trim())) {
        setEditError('Please enter a valid email address.')
        return
      }
    }

    setSavingEdit(true)

    try {
      const response = await api.put(`/business/${editingBusiness._id}`, {
        name: editForm.name.trim(),
        category: editForm.category,
        email: editForm.email.trim(),
        phone: editForm.phone.trim(),
        whatsappNumber: editForm.whatsappNumber.trim(),
        address: editForm.address.trim(),
        city: editForm.city.trim(),
        state: editForm.state.trim(),
        description: editForm.description.trim(),
      })

      const updatedBusiness =
        response.data.business || response.data.data?.business

      if (!updatedBusiness) {
        throw new Error('Updated business was not returned by the server.')
      }

      setBusinesses((previous) =>
        previous.map((item) =>
          item._id === editingBusiness._id
            ? {
                ...item,
                ...updatedBusiness,
                owner: updatedBusiness.owner || item.owner,
                qrCodeId: item.qrCodeId,
              }
            : item
        )
      )

      setSelectedBusiness((previous) =>
        previous?._id === editingBusiness._id
          ? {
              ...previous,
              ...updatedBusiness,
              owner: updatedBusiness.owner || previous.owner,
              qrCodeId: previous.qrCodeId,
            }
          : previous
      )

      setEditSuccess('Business details updated successfully!')
      await fetchBusinesses()
      setTimeout(() => {
        setEditingBusiness(null)
        setEditSuccess('')
      }, 900)
    } catch (err) {
      console.error('EDIT BUSINESS ERROR:', err)
      setEditError(
        err.response?.data?.message ||
          err.message ||
          'Unable to update business details.'
      )
    } finally {
      setSavingEdit(false)
    }
  }

  // SEARCH AND FILTER
  const filteredBusinesses = useMemo(() => {
    return businesses.filter((business) => {
      const searchText = search.toLowerCase()
      const matchesSearch = [
        business.name,
        business.owner?.name,
        business.owner?.email,
        business.category,
        business.city,
        business.whatsappNumber,
      ].some((value) => String(value || '').toLowerCase().includes(searchText))

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && business.isActive) ||
        (statusFilter === 'inactive' && !business.isActive)

      return matchesSearch && matchesStatus
    })
  }, [businesses, search, statusFilter])

  // STATISTICS
  const activeBusinesses = businesses.filter(
    (business) => business.isActive
  ).length
  const inactiveBusinesses = businesses.length - activeBusinesses

  const stats = [
    {
      title: 'Total Businesses',
      value: businesses.length,
      description: 'All registered businesses',
      icon: Store,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      title: 'Active Businesses',
      value: activeBusinesses,
      description: 'Currently active',
      icon: CheckCircle,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Inactive Businesses',
      value: inactiveBusinesses,
      description: 'Currently deactivated',
      icon: XCircle,
      color: 'bg-red-50 text-red-600',
    },
  ]

  // REVIEW PAGE URL
  const getReviewUrl = (business) => {
    if (!business.qrCodeId) return ''
    return `${window.location.origin}/review/${encodeURIComponent(
      business.qrCodeId
    )}`
  }

  // COPY REVIEW LINK
  const copyReviewLink = async (business) => {
    const reviewUrl = getReviewUrl(business)

    if (!reviewUrl) {
      setCopyMessage('QR code ID is not available.')
      return
    }

    try {
      await navigator.clipboard.writeText(reviewUrl)
      setCopyMessage('Review link copied successfully!')
    } catch (err) {
      console.error('COPY ERROR:', err)
      setCopyMessage('Unable to copy link. Please copy it manually.')
    }
  }

  // QR ACCESS STATUS
  const getQrAccessStatus = (business) => {
    const owner = business.owner

    if (!business.isActive) {
      return { available: false, label: 'Business inactive' }
    }

    if (owner?.isActive === false) {
      return { available: false, label: 'Owner inactive' }
    }

    if (owner?.approvalStatus && owner.approvalStatus !== 'approved') {
      return {
        available: false,
        label: `Owner ${owner.approvalStatus}`,
      }
    }

    if (!business.qrCodeId) {
      return { available: false, label: 'QR code unavailable' }
    }

    return { available: true, label: 'Review access enabled' }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* TOP NAVIGATION */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              to="/admin/home"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-100"
              aria-label="Back to admin dashboard"
            >
              <ArrowLeft size={19} />
            </Link>
            <div>
              <Link
                to="/admin/home"
                className="text-lg font-extrabold text-indigo-600"
              >
                RateLoop<span className="text-slate-900">.</span>
              </Link>
              <p className="text-xs text-slate-400">
                Admin / Business Management
              </p>
            </div>
          </div>

          <Link
            to="/admin/reviews"
            className="hidden items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-600 sm:inline-flex"
          >
            <MessageSquare size={17} />
            All Reviews
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-5 py-7 sm:px-8 sm:py-10">
        {/* PAGE HEADING */}
        <section className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600">
              <ShieldCheck size={14} />
              ADMIN CONTROL CENTER
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Business Management
            </h1>
            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Manage, monitor and control all registered businesses.
            </p>
          </div>

          <button
            onClick={fetchBusinesses}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh Businesses
          </button>
        </section>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{error}</span>
            <button
              onClick={fetchBusinesses}
              className="font-bold underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* STATISTICS */}
        <section className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon size={23} />
                  </div>
                  <Building2 size={19} className="text-slate-300" />
                </div>
                <p className="mt-5 text-sm font-semibold text-slate-500">
                  {stat.title}
                </p>
                <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                  {loading ? '...' : stat.value}
                </h2>
                <p className="mt-2 text-xs text-slate-400">
                  {stat.description}
                </p>
              </div>
            )
          })}
        </section>

        {/* BUSINESS LIST */}
        <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5 sm:p-7">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Registered Businesses
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  View and manage your business accounts.
                </p>
              </div>
              <div className="rounded-xl bg-indigo-50 px-3 py-2 text-sm font-bold text-indigo-600">
                {filteredBusinesses.length} Results
              </div>
            </div>

            {/* SEARCH AND FILTER */}
            <div className="flex flex-col gap-3 md:flex-row">
              <div className="relative flex-1">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search business, owner, email, city..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                />
              </div>
              <div className="relative md:w-56">
                <Filter
                  size={17}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm font-semibold text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
                >
                  <option value="all">All Businesses</option>
                  <option value="active">Active Only</option>
                  <option value="inactive">Inactive Only</option>
                </select>
              </div>
            </div>
          </div>

          {/* LOADING / EMPTY / BUSINESS RESULTS */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <RefreshCw size={30} className="animate-spin text-indigo-600" />
              <p className="mt-4 text-sm font-medium text-slate-500">
                Loading registered businesses...
              </p>
            </div>
          ) : filteredBusinesses.length === 0 ? (
            <div className="px-6 py-20 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Store size={30} />
              </div>
              <h3 className="mt-5 text-lg font-bold text-slate-800">
                No businesses found
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Try changing your search or status filter.
              </p>
              {(search || statusFilter !== 'all') && (
                <button
                  onClick={() => {
                    setSearch('')
                    setStatusFilter('all')
                  }}
                  className="mt-5 font-bold text-indigo-600 hover:text-indigo-800"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* DESKTOP TABLE */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-5">Business</th>
                      <th className="px-6 py-5">Owner</th>
                      <th className="px-6 py-5">Category</th>
                      <th className="px-6 py-5">WhatsApp</th>
                      <th className="px-6 py-5">Status</th>
                      <th className="px-6 py-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredBusinesses.map((business) => (
                      <tr
                        key={business._id}
                        className="transition hover:bg-slate-50/80"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                              <Store size={21} />
                            </div>
                            <div>
                              <p className="font-bold text-slate-900">
                                {business.name}
                              </p>
                              <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                                <MapPin size={12} />
                                {business.city || 'City not provided'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <p className="font-semibold text-slate-800">
                            {business.owner?.name || 'Unknown'}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {business.owner?.email || 'No email'}
                          </p>
                        </td>
                        <td className="px-6 py-5">
                          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                            {business.category || 'Uncategorized'}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-slate-600">
                          <div className="flex items-center gap-2">
                            <Phone size={14} className="text-emerald-600" />
                            {business.whatsappNumber || 'Not provided'}
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                              business.isActive
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-red-50 text-red-700'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                business.isActive
                                  ? 'bg-emerald-500'
                                  : 'bg-red-500'
                              }`}
                            />
                            {business.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditBusiness(business)}
                              className="inline-flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700 transition hover:bg-amber-100"
                            >
                              <Pencil size={14} />
                              Edit
                            </button>
                            <button
                              onClick={() => {
                                setSelectedBusiness(business)
                                setCopyMessage('')
                              }}
                              className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-600 transition hover:bg-indigo-100"
                            >
                              <Eye size={14} />
                              Details
                            </button>
                            <button
                              onClick={() => toggleStatus(business)}
                              disabled={updatingId === business._id}
                              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                business.isActive
                                  ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              }`}
                            >
                              <Power size={14} />
                              {updatingId === business._id
                                ? 'Updating...'
                                : business.isActive
                                  ? 'Deactivate'
                                  : 'Activate'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* MOBILE AND TABLET CARDS */}
              <div className="grid gap-4 p-5 lg:hidden sm:grid-cols-2">
                {filteredBusinesses.map((business) => (
                  <div
                    key={business._id}
                    className="rounded-2xl border border-slate-100 p-5 transition hover:border-indigo-200 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                          <Store size={21} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate font-bold text-slate-900">
                            {business.name}
                          </h3>
                          <p className="mt-1 text-xs text-slate-400">
                            {business.category || 'Uncategorized'}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                          business.isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {business.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm">
                      <div className="flex items-center gap-2 text-slate-600">
                        <User size={15} className="text-slate-400" />
                        {business.owner?.name || 'Unknown owner'}
                      </div>
                      <div className="flex items-center gap-2 text-slate-500">
                        <MapPin size={15} className="text-slate-400" />
                        {business.city || 'City not provided'}
                      </div>
                      <div className="flex items-center gap-2 text-slate-500">
                        <Phone size={15} className="text-slate-400" />
                        {business.whatsappNumber || 'No WhatsApp number'}
                      </div>
                      {business.owner?.email && (
                        <p className="break-all text-xs text-slate-400">
                          {business.owner.email}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 grid grid-cols-3 gap-2">
                      <button
                        onClick={() => openEditBusiness(business)}
                        className="flex items-center justify-center gap-1 rounded-xl bg-amber-50 px-2 py-3 text-sm font-bold text-amber-700 hover:bg-amber-100"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          setSelectedBusiness(business)
                          setCopyMessage('')
                        }}
                        className="flex items-center justify-center gap-1 rounded-xl bg-indigo-50 px-2 py-3 text-sm font-bold text-indigo-600 hover:bg-indigo-100"
                      >
                        <Eye size={15} />
                        Details
                      </button>
                      <button
                        onClick={() => toggleStatus(business)}
                        disabled={updatingId === business._id}
                        className={`flex items-center justify-center gap-1 rounded-xl px-2 py-3 text-xs font-bold disabled:opacity-50 ${
                          business.isActive
                            ? 'bg-red-50 text-red-600 hover:bg-red-100'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        <Power size={15} />
                        {updatingId === business._id
                          ? 'Wait...'
                          : business.isActive
                            ? 'Deactivate'
                            : 'Activate'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        {/* FOOTER */}
        <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 py-6 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} RateLoop. All rights reserved.</p>
          <Link
            to="/admin/home"
            className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-800"
          >
            <LayoutDashboard size={14} />
            Back to Admin Dashboard
          </Link>
        </footer>
      </main>

      {/* BUSINESS DETAILS MODAL */}
      {selectedBusiness && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedBusiness(null)}
        >
          <div
            className="my-auto w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* MODAL HEADER */}
            <div className="flex items-start justify-between border-b border-slate-100 p-6 sm:p-7">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <Store size={27} />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    {selectedBusiness.name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Business Details
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedBusiness(null)}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-6 overflow-y-auto p-6 sm:p-7">
              {/* BUSINESS INFORMATION */}
              <section>
                <h3 className="mb-4 flex items-center gap-2 font-bold text-slate-900">
                  <Building2 size={18} className="text-indigo-600" />
                  Business Information
                </h3>
                <div className="grid gap-4 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2">
                  <DetailItem label="Business Name" value={selectedBusiness.name} />
                  <DetailItem label="Category" value={selectedBusiness.category} />
                  <DetailItem label="Email" value={selectedBusiness.email} />
                  <DetailItem label="Phone" value={selectedBusiness.phone} />
                  <DetailItem label="City" value={selectedBusiness.city} />
                  <DetailItem label="State" value={selectedBusiness.state} />
                  <DetailItem label="Address" value={selectedBusiness.address} />
                  <DetailItem
                    label="WhatsApp Number"
                    value={selectedBusiness.whatsappNumber}
                  />
                  <DetailItem
                    label="Business Status"
                    value={selectedBusiness.isActive ? 'Active' : 'Inactive'}
                  />
                  <DetailItem label="Business ID" value={selectedBusiness._id} />
                  <DetailItem label="QR Code ID" value={selectedBusiness.qrCodeId} />
                  <div className="sm:col-span-2">
                    <DetailItem
                      label="Description"
                      value={selectedBusiness.description}
                    />
                  </div>
                </div>
              </section>

              {/* OWNER INFORMATION */}
              <section>
                <h3 className="mb-4 flex items-center gap-2 font-bold text-slate-900">
                  <User size={18} className="text-indigo-600" />
                  Owner Information
                </h3>
                <div className="space-y-3 rounded-2xl bg-slate-50 p-4">
                  <DetailItem label="Owner Name" value={selectedBusiness.owner?.name} />
                  <DetailItem label="Owner Email" value={selectedBusiness.owner?.email} />
                  <DetailItem
                    label="Owner Account Status"
                    value={
                      selectedBusiness.owner?.isActive === false
                        ? 'Inactive'
                        : selectedBusiness.owner?.isActive === true
                          ? 'Active'
                          : 'Not provided by API'
                    }
                  />
                  <DetailItem
                    label="Owner Approval"
                    value={
                      selectedBusiness.owner?.approvalStatus ||
                      'Not provided by API'
                    }
                  />
                </div>
              </section>

              {/* QR ACCESS MANAGEMENT */}
              <section>
                <h3 className="mb-4 flex items-center gap-2 font-bold text-slate-900">
                  <QrCode size={18} className="text-indigo-600" />
                  QR Review Access
                </h3>
                {(() => {
                  const qrStatus = getQrAccessStatus(selectedBusiness)
                  return (
                    <div className="rounded-2xl border border-slate-200 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-bold text-slate-800">
                            Customer Review Access
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {qrStatus.label}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                            qrStatus.available
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {qrStatus.available ? 'Available' : 'Blocked'}
                        </span>
                      </div>

                      {selectedBusiness.qrCodeId ? (
                        <div className="mt-5 space-y-3">
                          <button
                            onClick={() => copyReviewLink(selectedBusiness)}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
                          >
                            <Copy size={16} />
                            Copy Customer Review Link
                          </button>
                          {qrStatus.available && (
                            <a
                              href={getReviewUrl(selectedBusiness)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                            >
                              <ExternalLink size={16} />
                              Open Customer Review Page
                            </a>
                          )}
                          <p className="break-all rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
                            {getReviewUrl(selectedBusiness)}
                          </p>
                          {copyMessage && (
                            <p className="text-center text-sm font-semibold text-indigo-600">
                              {copyMessage}
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-700">
                          This business does not have a QR Code ID available.
                        </p>
                      )}
                    </div>
                  )
                })()}
              </section>

              {/* CREATED DATE */}
              {selectedBusiness.createdAt && (
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Calendar size={14} />
                  Registered on{' '}
                  {new Date(selectedBusiness.createdAt).toLocaleDateString()}
                </div>
              )}
            </div>

            {/* MODAL FOOTER */}
            <div className="flex flex-wrap justify-between gap-3 border-t border-slate-100 bg-slate-50 p-5">
              <button
                onClick={() => setSelectedBusiness(null)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100"
              >
                Close
              </button>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => openEditBusiness(selectedBusiness)}
                  className="flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-white hover:bg-amber-600"
                >
                  <Pencil size={16} />
                  Edit Business
                </button>
                <button
                  onClick={() => toggleStatus(selectedBusiness)}
                  disabled={updatingId === selectedBusiness._id}
                  className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white disabled:opacity-50 ${
                    selectedBusiness.isActive
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  <Power size={16} />
                  {updatingId === selectedBusiness._id
                    ? 'Updating...'
                    : selectedBusiness.isActive
                      ? 'Deactivate Business'
                      : 'Activate Business'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT BUSINESS MODAL */}
      {editingBusiness && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => !savingEdit && setEditingBusiness(null)}
        >
          <div
            className="my-auto w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-6">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Edit Business
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Update business information
                </p>
              </div>
              <button
                type="button"
                disabled={savingEdit}
                onClick={() => setEditingBusiness(null)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
                aria-label="Close edit form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={saveBusinessChanges}>
              <div className="max-h-[65vh] space-y-5 overflow-y-auto p-6">
                {editError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {editError}
                  </div>
                )}
                {editSuccess && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                    {editSuccess}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <EditField
                    label="Business Name *"
                    name="name"
                    value={editForm.name}
                    onChange={handleEditChange}
                    required
                    maxLength={120}
                  />

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Category *
                    </label>
                    <select
                      name="category"
                      value={editForm.category}
                      onChange={handleEditChange}
                      required
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
                    >
                      {BUSINESS_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <EditField
                    label="Business Email"
                    name="email"
                    type="email"
                    value={editForm.email}
                    onChange={handleEditChange}
                  />
                  <EditField
                    label="Phone Number"
                    name="phone"
                    value={editForm.phone}
                    onChange={handleEditChange}
                  />
                  <EditField
                    label="WhatsApp Number *"
                    name="whatsappNumber"
                    value={editForm.whatsappNumber}
                    onChange={handleEditChange}
                    required
                  />
                  <EditField
                    label="City *"
                    name="city"
                    value={editForm.city}
                    onChange={handleEditChange}
                    required
                  />
                  <EditField
                    label="State"
                    name="state"
                    value={editForm.state}
                    onChange={handleEditChange}
                  />
                  <div className="sm:col-span-2">
                    <EditField
                      label="Business Address *"
                      name="address"
                      value={editForm.address}
                      onChange={handleEditChange}
                      required
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Business Description
                    </label>
                    <textarea
                      name="description"
                      value={editForm.description}
                      onChange={handleEditChange}
                      maxLength={500}
                      rows={4}
                      placeholder="Enter business description..."
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
                    />
                    <p className="mt-1 text-right text-xs text-slate-400">
                      {editForm.description.length}/500
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-indigo-700">
                    <QrCode size={17} />
                    QR Code Protection
                  </div>
                  <p className="mt-1 text-xs leading-5 text-indigo-600">
                    Your existing QR Code ID and customer review history will remain unchanged.
                  </p>
                  <p className="mt-2 break-all text-xs text-indigo-500">
                    QR ID: {editingBusiness.qrCodeId || 'Not available'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 bg-slate-50 p-5">
                <button
                  type="button"
                  disabled={savingEdit}
                  onClick={() => setEditingBusiness(null)}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingEdit ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={16} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

// REUSABLE DETAIL ITEM
const DetailItem = ({ label, value }) => (
  <div className="min-w-0">
    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
      {label}
    </p>
    <p className="mt-1 break-words text-sm font-semibold text-slate-800">
      {value || 'Not provided'}
    </p>
  </div>
)

// REUSABLE EDIT FORM FIELD
const EditField = ({
  label,
  name,
  value,
  onChange,
  type = 'text',
  required = false,
  maxLength,
}) => (
  <div>
    <label className="mb-2 block text-sm font-semibold text-slate-700">
      {label}
    </label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      required={required}
      maxLength={maxLength}
      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
    />
  </div>
)

export default BusinessManagement
