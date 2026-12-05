import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Star,
  LayoutDashboard,
  Store,
  QrCode,
  MessageSquare,
  Settings,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
  Plus,
  RefreshCw,
  TrendingUp,
  Sparkles,
  AlertCircle,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'

const EMPTY_ANALYTICS = {
  totalReviews: 0,
  averageRating: 0,
  ratingCounts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
}

const OwnerDashboard = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [menuOpen, setMenuOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [business, setBusiness] = useState(null)
  const [analytics, setAnalytics] = useState(EMPTY_ANALYTICS)
  const [recentReviews, setRecentReviews] = useState([])
  const [error, setError] = useState('')
  const [reviewsError, setReviewsError] = useState('')

  const fetchDashboard = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError('')
      setReviewsError('')

      // Load business and reviews independently. A reviews API error
      // should not prevent the business profile from being displayed.
      const [businessResult, reviewsResult] = await Promise.allSettled([
        api.get('/business/me'),
        api.get('/reviews/my-business'),
      ])

      if (businessResult.status === 'fulfilled') {
        const data = businessResult.value.data
        setBusiness(data.business || data || null)
      } else {
        setBusiness(null)
        setError(
          businessResult.reason?.response?.data?.message ||
            'Unable to load your business profile.'
        )
      }

      if (reviewsResult.status === 'fulfilled') {
        const data = reviewsResult.value.data
        setAnalytics({
          ...EMPTY_ANALYTICS,
          ...(data.analytics || {}),
          ratingCounts: {
            ...EMPTY_ANALYTICS.ratingCounts,
            ...(data.analytics?.ratingCounts || {}),
          },
        })
        setRecentReviews((data.reviews || []).slice(0, 5))
      } else {
        setAnalytics(EMPTY_ANALYTICS)
        setRecentReviews([])
        setReviewsError(
          reviewsResult.reason?.response?.data?.message ||
            'Unable to load customer reviews right now.'
        )
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load dashboard information.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchDashboard()
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const navigation = [
    { label: 'Overview', path: '/owner/home', icon: LayoutDashboard },
    { label: 'Business Profile', path: '/owner/business', icon: Store },
    { label: 'QR Code', path: '/owner/qr-code', icon: QrCode },
    { label: 'Customer Reviews', path: '/owner/reviews', icon: MessageSquare },
  ]

  const ratingCounts = analytics.ratingCounts || EMPTY_ANALYTICS.ratingCounts
  const totalReviews = Number(analytics.totalReviews || 0)
  const isBusinessActive = business?.isActive === true

  const formattedDate = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 lg:hidden">
        <Link to="/owner/home" className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white">
            <Star size={20} fill="currentColor" />
          </div>
          <span className="text-xl font-extrabold">
            Rate<span className="text-indigo-600">Loop</span>
          </span>
        </Link>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg border p-2"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </header>

      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            menuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex h-20 items-center justify-between border-b border-slate-100 px-7">
            <Link to="/owner/home" className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
                <Star size={22} fill="currentColor" />
              </div>
              <span className="text-2xl font-extrabold tracking-tight">
                Rate<span className="text-indigo-600">Loop</span>
              </span>
            </Link>

            <button
              onClick={() => setMenuOpen(false)}
              className="rounded-lg p-2 lg:hidden"
              aria-label="Close navigation"
            >
              <X size={20} />
            </button>
          </div>

          {/* Profile */}
          <div className="m-5 rounded-2xl bg-indigo-50 p-4">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
                {user?.name?.charAt(0)?.toUpperCase() || 'O'}
              </div>
              <div className="min-w-0">
                <p className="truncate font-bold text-slate-900">
                  {user?.name || 'Business Owner'}
                </p>
                <p className="text-xs text-indigo-600">Business Owner</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex-1 px-4">
            <p className="mb-3 px-3 text-xs font-bold uppercase tracking-widest text-slate-400">
              Workspace
            </p>

            <nav className="space-y-2">
              {navigation.map(({ label, path, icon: Icon }) => {
                const active = location.pathname === path

                return (
                  <Link
                    key={path}
                    to={path}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-4 py-3 font-medium transition ${
                      active
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-indigo-600'
                    }`}
                  >
                    <Icon size={19} />
                    <span>{label}</span>
                    {active && (
                      <span className="ml-auto h-2 w-2 rounded-full bg-white" />
                    )}
                  </Link>
                )
              })}
            </nav>

            <p className="mb-3 mt-9 px-3 text-xs font-bold uppercase tracking-widest text-slate-400">
              Account
            </p>

            <Link
              to="/owner/business"
              onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 font-medium transition ${
                location.pathname === '/owner/business'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-indigo-600'
              }`}
            >
              <Store size={19} />
              Business Settings
            </Link>

            <Link
              to="/owner/account"
              onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 font-medium transition ${
                location.pathname === '/owner/account'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-indigo-600'
              }`}
            >
              <Settings size={19} />
              Account Settings
              {location.pathname === '/owner/account' && (
                <span className="ml-auto h-2 w-2 rounded-full bg-white" />
              )}
            </Link>
          </div>

          {/* Sidebar Bottom */}
          <div className="border-t border-slate-100 p-5">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 font-semibold text-red-600 transition hover:bg-red-50"
            >
              <LogOut size={19} />
              Logout
            </button>
            <p className="mt-4 text-center text-xs text-slate-400">
              RateLoop Business Workspace
            </p>
          </div>
        </aside>

        {/* Mobile overlay */}
        {menuOpen && (
          <button
            aria-label="Close menu overlay"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          />
        )}

        {/* Main Content */}
        <main className="min-w-0 flex-1">
          {/* Top Header */}
          <div className="hidden items-center justify-between border-b border-slate-200 bg-white px-8 py-5 lg:flex">
            <div>
              <p className="text-sm text-slate-400">
                Business Workspace / Overview
              </p>
              <h2 className="mt-1 text-lg font-bold text-slate-800">
                Dashboard Overview
              </h2>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={() => fetchDashboard(true)}
                disabled={refreshing}
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? 'animate-spin' : ''}
                />
                {refreshing ? 'Refreshing...' : 'Refresh'}
              </button>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 font-bold text-indigo-700">
                {user?.name?.charAt(0)?.toUpperCase() || 'O'}
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-7xl space-y-7 p-5 sm:p-7 lg:p-9">
            {/* Welcome Section */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-7 text-white shadow-xl shadow-indigo-100 sm:p-10">
              <div className="relative z-10 max-w-2xl">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm">
                  <Sparkles size={16} />
                  Your business workspace
                </div>

                <h1 className="text-3xl font-black leading-tight sm:text-4xl">
                  Welcome back, {user?.name || 'Owner'}!
                </h1>

                <p className="mt-3 text-indigo-100">
                  {business?.name
                    ? `Manage ${business.name}, understand your customers and grow your business.`
                    : 'Set up your business profile and start collecting customer feedback.'}
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    to="/owner/qr-code"
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-indigo-700 transition hover:bg-indigo-50"
                  >
                    <QrCode size={18} />
                    Open QR Code
                  </Link>

                  <Link
                    to="/owner/business"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 font-semibold text-white transition hover:bg-white/20"
                  >
                    Manage Business
                    <ArrowUpRight size={17} />
                  </Link>
                </div>
              </div>

              <div className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full border-[45px] border-white/10" />
              <div className="pointer-events-none absolute -bottom-36 right-40 h-80 w-80 rounded-full bg-white/5 blur-2xl" />
            </section>

            {/* Business and date */}
            <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-xl font-bold text-slate-900">
                    {business?.name || 'Your Business'}
                  </h2>

                  {business && (
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                        isBusinessActive
                          ? 'bg-green-50 text-green-700'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {isBusinessActive ? 'Active' : 'Inactive'}
                    </span>
                  )}
                </div>

                <p className="mt-1 text-sm text-slate-500">
                  {business?.city || 'Manage your business performance'}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <p className="text-sm text-slate-400">{formattedDate}</p>
                <button
                  onClick={() => fetchDashboard(true)}
                  disabled={refreshing}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 disabled:opacity-60 lg:hidden"
                >
                  <RefreshCw
                    size={15}
                    className={refreshing ? 'animate-spin' : ''}
                  />
                  Refresh
                </button>
              </div>
            </section>

            {/* Business profile/API error */}
            {error && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <span className="flex items-center gap-2">
                  <AlertCircle size={17} />
                  {error}
                </span>
                <button
                  onClick={() => fetchDashboard(true)}
                  className="font-bold underline"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Loading */}
            {loading ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
                Loading your business information...
              </div>
            ) : (
              <>
                {/* Inactive business notice */}
                {business && !isBusinessActive && (
                  <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-800">
                    <AlertCircle size={21} className="mt-0.5 shrink-0" />
                    <div>
                      <h3 className="font-bold">Your business is inactive</h3>
                      <p className="mt-1 text-sm leading-6">
                        Your QR review page is currently unavailable to customers.
                        Contact your administrator if you need your business reactivated.
                      </p>
                    </div>
                  </div>
                )}

                {/* Analytics */}
                <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="grid h-12 w-12 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                        <MessageSquare size={23} />
                      </div>
                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                        Customer feedback
                      </span>
                    </div>

                    <p className="mt-5 text-sm font-medium text-slate-500">
                      Total Reviews
                    </p>
                    <h3 className="mt-1 text-3xl font-black text-slate-900">
                      {analytics.totalReviews}
                    </h3>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="grid h-12 w-12 place-items-center rounded-xl bg-amber-50 text-amber-500">
                        <Star size={23} fill="currentColor" />
                      </div>
                      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                        Out of 5
                      </span>
                    </div>

                    <p className="mt-5 text-sm font-medium text-slate-500">
                      Average Rating
                    </p>
                    <h3 className="mt-1 text-3xl font-black text-slate-900">
                      {Number(analytics.averageRating || 0).toFixed(1)}
                      <span className="ml-1 text-lg font-semibold text-slate-400">
                        / 5
                      </span>
                    </h3>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="grid h-12 w-12 place-items-center rounded-xl bg-green-50 text-green-600">
                        <TrendingUp size={23} />
                      </div>
                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                        Highest rating
                      </span>
                    </div>

                    <p className="mt-5 text-sm font-medium text-slate-500">
                      5-Star Reviews
                    </p>
                    <h3 className="mt-1 text-3xl font-black text-slate-900">
                      {ratingCounts[5] || 0}
                    </h3>
                  </div>
                </section>

                {/* Rating Distribution */}
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
                  <div className="mb-6">
                    <h2 className="text-xl font-bold text-slate-900">
                      Rating Distribution
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Breakdown of customer ratings across all visible reviews.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {[5, 4, 3, 2, 1].map((rating) => {
                      const count = Number(ratingCounts[rating] || 0)
                      const percentage = totalReviews
                        ? Math.round((count / totalReviews) * 100)
                        : 0

                      return (
                        <div
                          key={rating}
                          className="grid grid-cols-[48px_minmax(0,1fr)_76px] items-center gap-3"
                        >
                          <div className="flex items-center gap-1 text-sm font-semibold text-slate-700">
                            {rating}
                            <Star
                              size={14}
                              className="fill-amber-400 text-amber-400"
                            />
                          </div>

                          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-amber-400 transition-all duration-500"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>

                          <div className="text-right text-xs tabular-nums text-slate-500">
                            <span className="font-bold text-slate-700">
                              {count}
                            </span>
                            <span className="ml-1">({percentage}%)</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {totalReviews === 0 && (
                    <p className="mt-5 rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-500">
                      Rating distribution will appear after customers submit reviews.
                    </p>
                  )}
                </section>

                {/* Reviews API notice */}
                {reviewsError && (
                  <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                    <AlertCircle size={18} className="mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold">Review analytics unavailable</p>
                      <p className="mt-1">{reviewsError}</p>
                    </div>
                  </div>
                )}

                {/* Quick Actions */}
                <section>
                  <div className="mb-5">
                    <h2 className="text-xl font-bold text-slate-900">
                      Quick Actions
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Manage your business in one click.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <Link
                      to="/owner/business"
                      className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg"
                    >
                      <div className="flex items-center justify-between">
                        <div className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                          <Store size={22} />
                        </div>
                        <ArrowUpRight className="text-slate-300 transition group-hover:text-indigo-600" />
                      </div>
                      <h3 className="mt-5 font-bold text-slate-900">
                        Business Profile
                      </h3>
                      <p className="mt-2 text-sm text-slate-500">
                        Update your business name, details and WhatsApp number.
                      </p>
                    </Link>

                    <Link
                      to="/owner/qr-code"
                      className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg"
                    >
                      <div className="flex items-center justify-between">
                        <div className="grid h-11 w-11 place-items-center rounded-xl bg-violet-50 text-violet-600">
                          <QrCode size={22} />
                        </div>
                        <ArrowUpRight className="text-slate-300 transition group-hover:text-indigo-600" />
                      </div>
                      <h3 className="mt-5 font-bold text-slate-900">
                        QR Code Generator
                      </h3>
                      <p className="mt-2 text-sm text-slate-500">
                        Generate and download your customer review QR code.
                      </p>
                    </Link>

                    <Link
                      to="/owner/reviews"
                      className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg"
                    >
                      <div className="flex items-center justify-between">
                        <div className="grid h-11 w-11 place-items-center rounded-xl bg-green-50 text-green-600">
                          <MessageSquare size={22} />
                        </div>
                        <ArrowUpRight className="text-slate-300 transition group-hover:text-indigo-600" />
                      </div>
                      <h3 className="mt-5 font-bold text-slate-900">
                        Customer Reviews
                      </h3>
                      <p className="mt-2 text-sm text-slate-500">
                        Read feedback, ratings and customer comments.
                      </p>
                    </Link>
                  </div>
                </section>

                {/* Recent Reviews */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-6">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        Recent Customer Reviews
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Latest feedback received by your business.
                      </p>
                    </div>

                    <Link
                      to="/owner/reviews"
                      className="inline-flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-700"
                    >
                      View all
                      <ArrowUpRight size={16} />
                    </Link>
                  </div>

                  {recentReviews.length === 0 ? (
                    <div className="p-10 text-center">
                      <MessageSquare
                        size={35}
                        className="mx-auto text-slate-300"
                      />
                      <h3 className="mt-3 font-bold text-slate-700">
                        No reviews to display
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        When customers submit visible reviews, they will appear here.
                      </p>
                      <Link
                        to="/owner/qr-code"
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
                      >
                        <Plus size={17} />
                        Open QR Code
                      </Link>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {recentReviews.map((review) => (
                        <div
                          key={review._id}
                          className="flex flex-col gap-3 p-6 sm:flex-row sm:items-start sm:justify-between"
                        >
                          <div className="min-w-0">
                            <h3 className="font-bold text-slate-900">
                              {review.customerName || 'Anonymous Customer'}
                            </h3>

                            <div className="mt-2 flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  size={15}
                                  className={
                                    star <= review.rating
                                      ? 'fill-amber-400 text-amber-400'
                                      : 'text-slate-200'
                                  }
                                />
                              ))}
                              <span className="ml-1 text-xs text-slate-500">
                                {review.rating}/5
                              </span>
                            </div>

                            {review.service && (
                              <p className="mt-2 text-xs font-semibold text-indigo-600">
                                {review.service}
                              </p>
                            )}

                            <p className="mt-2 break-words text-sm leading-6 text-slate-600">
                              {review.comment}
                            </p>
                          </div>

                          <p className="shrink-0 text-xs text-slate-400">
                            {review.createdAt
                              ? new Date(review.createdAt).toLocaleDateString('en-IN')
                              : ''}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}

            <footer className="pb-4 text-center text-xs text-slate-400">
              © {new Date().getFullYear()} RateLoop. Business Workspace.
            </footer>
          </div>
        </main>
      </div>
    </div>
  )
}

export default OwnerDashboard
