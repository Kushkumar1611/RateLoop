
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Store,
  MessageSquare,
  Users,
  Star,
  TrendingUp,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
  RefreshCw,
  ShieldCheck,
  Activity,
  Clock,
  CheckCircle,
  XCircle,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'

const AdminDashboard = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [businesses, setBusinesses] = useState([])
  const [reviews, setReviews] = useState([])
  const [pendingOwners, setPendingOwners] = useState([])

  const [loading, setLoading] = useState(true)
  const [approvalLoading, setApprovalLoading] = useState('')
  const [error, setError] = useState('')
  const [approvalError, setApprovalError] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // LOAD DASHBOARD DATA
  const loadDashboard = async () => {
    setLoading(true)
    setError('')

    try {
      const [
        businessResponse,
        reviewResponse,
        pendingOwnersResponse,
      ] = await Promise.all([
        api.get('/business'),
        api.get('/reviews/admin/all'),
        api.get('/admin/owners/pending'),
      ])

      const businessData = businessResponse.data
      const reviewData = reviewResponse.data
      const ownerData = pendingOwnersResponse.data

      const businessList =
        businessData.businesses ||
        businessData.data?.businesses ||
        (Array.isArray(businessData) ? businessData : [])

      const reviewList =
        reviewData.reviews ||
        reviewData.data?.reviews ||
        (Array.isArray(reviewData) ? reviewData : [])

      const ownerList =
        ownerData.owners ||
        ownerData.data?.owners ||
        []

      setBusinesses(businessList)
      setReviews(reviewList)
      setPendingOwners(ownerList)
    } catch (err) {
      console.error('Admin dashboard error:', err)

      setError(
        err.response?.data?.message ||
        'Unable to load dashboard information.'
      )
    } finally {
      setLoading(false)
    }
  }

  // APPROVE OR REJECT OWNER
  const handleOwnerApproval = async (ownerId, status) => {
    const action =
      status === 'approved' ? 'approve' : 'reject'

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this owner?`
    )

    if (!confirmed) return

    setApprovalLoading(ownerId)
    setApprovalError('')

    try {
      await api.patch(`/admin/owners/${ownerId}/approval`, {
        approvalStatus: status,
      })

      setPendingOwners((previous) =>
        previous.filter((owner) => owner._id !== ownerId)
      )

      await loadDashboard()
    } catch (err) {
      console.error('OWNER APPROVAL ERROR:', err)

      setApprovalError(
        err.response?.data?.message ||
        `Unable to ${action} owner. Please try again.`
      )
    } finally {
      setApprovalLoading('')
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  // LOGOUT
  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  // DASHBOARD CALCULATIONS
  const activeBusinesses = businesses.filter(
    (business) => business.isActive === true
  ).length

  const inactiveBusinesses =
    businesses.length - activeBusinesses

  const averageRating = reviews.length
    ? (
        reviews.reduce(
          (total, review) =>
            total + Number(review.rating || 0),
          0
        ) / reviews.length
      ).toFixed(1)
    : '0.0'

  const ownerIds = businesses
    .map((business) => {
      const owner = business.owner

      if (!owner) return null

      return typeof owner === 'object'
        ? owner._id || owner.id
        : owner
    })
    .filter(Boolean)

  const totalOwners = new Set(
    ownerIds.map(String)
  ).size

  const recentReviews = [...reviews]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 5)

  // STATISTICS
  const stats = [
    {
      title: 'Total Businesses',
      value: businesses.length,
      icon: Store,
      color: 'bg-indigo-50 text-indigo-600',
      description: 'All registered businesses',
    },
    {
      title: 'Active Businesses',
      value: activeBusinesses,
      icon: Activity,
      color: 'bg-emerald-50 text-emerald-600',
      description: `${inactiveBusinesses} inactive businesses`,
    },
    {
      title: 'Owners with Businesses',
      value: totalOwners || '—',
      icon: Users,
      color: 'bg-violet-50 text-violet-600',
      description: 'Unique business owners',
    },
    {
      title: 'Total Reviews',
      value: reviews.length,
      icon: MessageSquare,
      color: 'bg-amber-50 text-amber-600',
      description: 'Customer feedback received',
    },
  ]

  // SIDEBAR NAVIGATION
  const navigation = [
    {
      name: 'Overview',
      path: '/admin/home',
      icon: LayoutDashboard,
      active: true,
    },
    {
      name: 'Owner Approvals',
      path: '/admin/home#owner-approvals',
      icon: Users,
      badge: pendingOwners.length,
    },
    {
      name: 'Owner Management',
      path: '/admin/owners',
      icon: ShieldCheck,
    },
    {
      name: 'Manage Businesses',
      path: '/admin/businesses',
      icon: Store,
    },
    {
      name: 'All Customer Reviews',
      path: '/admin/reviews',
      icon: MessageSquare,
    },
  ]

  return (
    <div className="min-h-screen bg-slate-50">

      {/* MOBILE HEADER */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b bg-white px-5 py-4 lg:hidden">
        <Link
          to="/admin/home"
          className="text-xl font-extrabold text-indigo-600"
        >
          RateLoop<span className="text-slate-800">.</span>
        </Link>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="rounded-xl border p-2 text-slate-700"
          aria-label="Toggle navigation"
        >
          {sidebarOpen ? (
            <X size={22} />
          ) : (
            <Menu size={22} />
          )}
        </button>
      </header>

      <div className="flex min-h-screen">

        {/* SIDEBAR */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r bg-white transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            sidebarOpen
              ? 'translate-x-0'
              : '-translate-x-full'
          }`}
        >
          {/* BRAND */}
          <div className="flex items-center gap-3 border-b px-7 py-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
              <Star size={23} fill="currentColor" />
            </div>

            <div>
              <h1 className="text-xl font-extrabold text-slate-900">
                RateLoop
              </h1>

              <p className="text-xs font-semibold tracking-wider text-indigo-600">
                ADMIN CONTROL
              </p>
            </div>
          </div>

          {/* ADMIN PROFILE */}
          <div className="border-b px-5 py-6">
            <div className="flex items-center gap-3 rounded-2xl bg-indigo-50 p-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-600 font-bold text-white">
                {user?.name?.charAt(0)?.toUpperCase() || 'A'}
              </div>

              <div className="min-w-0">
                <p className="truncate font-bold text-slate-900">
                  {user?.name || 'Administrator'}
                </p>

                <p className="text-xs font-medium text-indigo-600">
                  Super Admin
                </p>
              </div>
            </div>
          </div>

          {/* NAVIGATION */}
          <nav className="flex-1 space-y-2 overflow-y-auto px-5 py-6">
            <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-slate-400">
              Main Menu
            </p>

            {navigation.map((item) => {
              const Icon = item.icon

              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 font-semibold transition ${
                    item.active
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                      : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-600'
                  }`}
                >
                  <Icon size={19} />

                  <span>{item.name}</span>

                  {item.badge > 0 && (
                    <span className="ml-auto rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700">
                      {item.badge}
                    </span>
                  )}

                  {item.active && (
                    <ArrowUpRight
                      size={16}
                      className="ml-auto"
                    />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* SIDEBAR FOOTER */}
          <div className="border-t p-5">
            <div className="mb-4 rounded-2xl bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                <ShieldCheck
                  size={17}
                  className="text-emerald-600"
                />
                Secure Admin Access
              </div>

              <p className="mt-2 text-xs leading-5 text-slate-500">
                Manage businesses, approve owners and monitor customer feedback.
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 font-semibold text-red-600 transition hover:bg-red-50"
            >
              <LogOut size={19} />
              Logout
            </button>
          </div>
        </aside>

        {/* MOBILE OVERLAY */}
        {sidebarOpen && (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          />
        )}

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">

          {/* TOP BAR */}
          <div className="mb-8 hidden items-center justify-between lg:flex">
            <div>
              <p className="text-sm font-medium text-slate-400">
                RateLoop / Admin
              </p>

              <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                Admin Control Center
              </h2>
            </div>

            <button
              onClick={loadDashboard}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? 'animate-spin' : ''}
              />
              Refresh Data
            </button>
          </div>

          {/* WELCOME SECTION */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 p-7 text-white shadow-xl shadow-indigo-200 sm:p-10">
            <div className="relative z-10 max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold">
                <ShieldCheck size={14} />
                Administrator Dashboard
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Welcome back, {user?.name?.split(' ')[0] || 'Admin'}!
              </h1>

              <p className="mt-4 max-w-xl leading-7 text-indigo-100">
                Manage your RateLoop platform, monitor businesses, approve
                owner registrations, and keep track of customer feedback.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/admin/businesses"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-indigo-700 transition hover:bg-indigo-50"
                >
                  <Store size={18} />
                  Manage Businesses
                </Link>

                <a
                  href="#owner-approvals"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 font-bold text-white transition hover:bg-white/20"
                >
                  <Users size={18} />
                  Owner Approvals
                </a>
              </div>
            </div>

            <div className="absolute -right-12 -top-16 h-72 w-72 rounded-full border-[35px] border-white/10" />
            <div className="absolute -bottom-28 right-28 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          </section>

          {/* DASHBOARD ERROR */}
          {error && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <span>{error}</span>

              <button
                onClick={loadDashboard}
                className="font-bold underline"
              >
                Try again
              </button>
            </div>
          )}

          {/* OWNER APPROVAL MANAGEMENT */}
          <section
            id="owner-approvals"
            className="mt-9 scroll-mt-24 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-7"
          >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-extrabold text-slate-900">
                    Owner Approvals
                  </h2>

                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
                    {pendingOwners.length} Pending
                  </span>
                </div>

                <p className="mt-1 text-sm text-slate-500">
                  Review and approve new business owner registrations.
                </p>
              </div>

              <button
                onClick={loadDashboard}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={15}
                  className={loading ? 'animate-spin' : ''}
                />
                Refresh
              </button>
            </div>

            {approvalError && (
              <div className="mb-4 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">
                {approvalError}
              </div>
            )}

            {loading ? (
              <p className="py-8 text-center text-sm text-slate-400">
                Loading owner registrations...
              </p>
            ) : pendingOwners.length === 0 ? (
              <div className="rounded-xl bg-emerald-50 px-5 py-10 text-center">
                <CheckCircle
                  size={35}
                  className="mx-auto text-emerald-600"
                />

                <h3 className="mt-3 font-bold text-slate-800">
                  All caught up!
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  There are no pending owner registrations.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingOwners.map((owner) => (
                  <div
                    key={owner._id}
                    className="flex flex-col gap-4 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-indigo-50 text-lg font-bold text-indigo-600">
                        {owner.name?.charAt(0)?.toUpperCase() || 'O'}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-bold text-slate-800">
                          {owner.name}
                        </h3>

                        <p className="truncate text-sm text-slate-500">
                          {owner.email}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Registered:{' '}
                          {owner.createdAt
                            ? new Date(owner.createdAt).toLocaleDateString()
                            : 'Date unavailable'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 sm:shrink-0">
                      <button
                        type="button"
                        disabled={approvalLoading === owner._id}
                        onClick={() =>
                          handleOwnerApproval(owner._id, 'approved')
                        }
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                      >
                        <CheckCircle size={16} />

                        {approvalLoading === owner._id
                          ? 'Processing...'
                          : 'Approve'}
                      </button>

                      <button
                        type="button"
                        disabled={approvalLoading === owner._id}
                        onClick={() =>
                          handleOwnerApproval(owner._id, 'rejected')
                        }
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                      >
                        <XCircle size={16} />
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* STATISTICS */}
          <section className="mt-9">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Platform Overview
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Your platform statistics
                </p>
              </div>

              <button
                onClick={loadDashboard}
                disabled={loading}
                className="rounded-xl p-2 text-slate-500 hover:bg-white lg:hidden"
                aria-label="Refresh dashboard"
              >
                <RefreshCw
                  size={19}
                  className={loading ? 'animate-spin' : ''}
                />
              </button>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon

                return (
                  <div
                    key={stat.title}
                    className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="flex items-center justify-between">
                      <div className={`rounded-xl p-3 ${stat.color}`}>
                        <Icon size={22} />
                      </div>

                      <TrendingUp size={18} className="text-slate-300" />
                    </div>

                    <p className="mt-5 text-sm font-semibold text-slate-500">
                      {stat.title}
                    </p>

                    <h3 className="mt-2 text-3xl font-extrabold text-slate-900">
                      {loading ? '...' : stat.value}
                    </h3>

                    <p className="mt-2 text-xs text-slate-400">
                      {stat.description}
                    </p>
                  </div>
                )
              })}
            </div>
          </section>

          {/* RATING AND BUSINESS STATUS */}
          <section className="mt-6 grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-amber-50 p-3 text-amber-500">
                  <Star size={23} fill="currentColor" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    Platform Average Rating
                  </p>

                  <h3 className="mt-1 text-3xl font-extrabold text-slate-900">
                    {loading ? '...' : averageRating}

                    <span className="ml-2 text-sm font-medium text-slate-400">
                      / 5.0
                    </span>
                  </h3>
                </div>
              </div>

              <p className="mt-5 text-sm text-slate-500">
                Calculated from the reviews returned by the admin reviews API.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                  <Activity size={23} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    Business Status
                  </p>

                  <h3 className="mt-1 text-3xl font-extrabold text-slate-900">
                    {loading
                      ? '...'
                      : `${activeBusinesses} / ${businesses.length}`}
                  </h3>
                </div>
              </div>

              <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{
                    width: `${
                      businesses.length
                        ? (activeBusinesses / businesses.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>

              <p className="mt-2 text-xs text-slate-400">
                Active businesses out of all businesses
              </p>
            </div>
          </section>

          {/* RECENT REVIEWS */}
          <section className="mt-9 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-7">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Recent Customer Reviews
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Latest feedback across your platform
                </p>
              </div>

              <Link
                to="/admin/reviews"
                className="inline-flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-800"
              >
                View All
                <ArrowUpRight size={16} />
              </Link>
            </div>

            {loading ? (
              <p className="py-8 text-center text-sm text-slate-400">
                Loading recent reviews...
              </p>
            ) : recentReviews.length === 0 ? (
              <div className="py-10 text-center">
                <MessageSquare
                  size={35}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-3 font-semibold text-slate-700">
                  No reviews yet
                </p>

                <p className="mt-1 text-sm text-slate-400">
                  Customer reviews will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentReviews.map((review) => (
                  <div
                    key={review._id}
                    className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-slate-800">
                        {review.customerName || 'Customer'}
                      </p>

                      <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                        {review.comment || 'No comment provided'}
                      </p>

                      <p className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                        <Clock size={13} />

                        {review.createdAt
                          ? new Date(review.createdAt).toLocaleDateString()
                          : 'Date unavailable'}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1 self-start rounded-lg bg-amber-50 px-3 py-2 text-sm font-bold text-amber-600 sm:self-center">
                      <Star size={15} fill="currentColor" />
                      {review.rating || 0}/5
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* QUICK ACTIONS */}
          <section className="mt-9">
            <h2 className="mb-5 text-xl font-extrabold text-slate-900">
              Quick Actions
            </h2>

            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

              {/* BUSINESS MANAGEMENT */}
              <Link
                to="/admin/businesses"
                className="group flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:border-indigo-200 hover:shadow-lg"
              >
                <div className="flex items-center gap-4">
                  <div className="rounded-xl bg-indigo-50 p-4 text-indigo-600">
                    <Store size={24} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      Business Management
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      View and manage all businesses
                    </p>
                  </div>
                </div>

                <ArrowUpRight
                  size={20}
                  className="text-slate-400 transition group-hover:text-indigo-600"
                />
              </Link>

              {/* REVIEW MANAGEMENT */}
              <Link
                to="/admin/reviews"
                className="group flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:border-indigo-200 hover:shadow-lg"
              >
                <div className="flex items-center gap-4">
                  <div className="rounded-xl bg-violet-50 p-4 text-violet-600">
                    <MessageSquare size={24} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      Review Management
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Monitor and moderate customer reviews
                    </p>
                  </div>
                </div>

                <ArrowUpRight
                  size={20}
                  className="text-slate-400 transition group-hover:text-indigo-600"
                />
              </Link>

              {/* OWNER MANAGEMENT */}
              <Link
                to="/admin/owners"
                className="group flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:border-indigo-200 hover:shadow-lg"
              >
                <div className="flex items-center gap-4">
                  <div className="rounded-xl bg-emerald-50 p-4 text-emerald-600">
                    <Users size={24} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      Owner Management
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Approve, activate and manage owners
                    </p>
                  </div>
                </div>

                <ArrowUpRight
                  size={20}
                  className="text-slate-400 transition group-hover:text-indigo-600"
                />
              </Link>

            </div>
          </section>

          {/* FOOTER */}
          <footer className="mt-10 border-t border-slate-200 py-6 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} RateLoop. Admin Control Center.
          </footer>
        </main>
      </div>
    </div>
  )
}

export default AdminDashboard
