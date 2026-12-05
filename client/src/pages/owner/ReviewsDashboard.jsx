
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Star,
  MessageSquare,
  TrendingUp,
  Search,
  Filter,
  RefreshCw,
  ArrowLeft,
  ArrowUpRight,
  Store,
  LayoutDashboard,
  QrCode,
  User,
  CalendarDays,
  ShieldCheck,
  CheckCircle,
  X,
} from 'lucide-react'

import api from '../../services/api'

const ReviewsDashboard = () => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [ratingFilter, setRatingFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState('newest')

  const fetchReviews = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/reviews/my-business')
      setData(response.data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load reviews.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReviews()
  }, [])

  const allReviews = data?.reviews || []
  const analytics = data?.analytics
  const ratingCounts = analytics?.ratingCounts || {}

  const filteredReviews = useMemo(() => {
    let result = [...allReviews]

    if (ratingFilter !== 'all') {
      result = result.filter(
        (review) => Number(review.rating) === Number(ratingFilter)
      )
    }

    if (search.trim()) {
      const term = search.toLowerCase()

      result = result.filter((review) =>
        [
          review.customerName,
          review.service,
          review.comment,
        ].some((value) =>
          String(value || '').toLowerCase().includes(term)
        )
      )
    }

    result.sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime()
      const dateB = new Date(b.createdAt || 0).getTime()

      return sortOrder === 'newest'
        ? dateB - dateA
        : dateA - dateB
    })

    return result
  }, [allReviews, ratingFilter, search, sortOrder])

  const ratingDistribution = [5, 4, 3, 2, 1].map((rating) => {
    const count = Number(ratingCounts[rating] || 0)
    const total = Number(analytics?.totalReviews || 0)

    return {
      rating,
      count,
      percentage: total ? (count / total) * 100 : 0,
    }
  })

  const clearFilters = () => {
    setSearch('')
    setRatingFilter('all')
    setSortOrder('newest')
  }

  const businessName = data?.business?.name || 'Your Business'

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 sm:px-8">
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
                Owner / Customer Reviews
              </p>
            </div>
          </div>

          <Link
            to="/owner/qr-code"
            className="hidden items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2.5 text-sm font-bold text-indigo-600 transition hover:bg-indigo-100 sm:inline-flex"
          >
            <QrCode size={17} />
            My QR Code
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] space-y-8 px-5 py-7 sm:px-8 sm:py-10">
        {/* Heading */}
        <section className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600">
              <ShieldCheck size={14} />
              BUSINESS OWNER PORTAL
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Customer Reviews
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm">
                <Store size={16} className="text-indigo-600" />
                {businessName}
              </span>
            </div>

            <p className="mt-3 text-sm text-slate-500">
              View customer feedback and monitor your business reputation.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Only reviews approved for public display are shown here.
            </p>
          </div>

          <button
            onClick={fetchReviews}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh Reviews
          </button>
        </section>

        {/* Error */}
        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{error}</span>
            <button
              onClick={fetchReviews}
              className="font-bold underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Analytics */}
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[
            {
              title: 'Total Reviews',
              value: analytics?.totalReviews || 0,
              description: 'Approved customer feedback',
              icon: MessageSquare,
              color: 'bg-indigo-50 text-indigo-600',
            },
            {
              title: 'Average Rating',
              value: `${analytics?.averageRating || '0.0'}/5`,
              description: 'Your overall customer rating',
              icon: Star,
              color: 'bg-amber-50 text-amber-600',
            },
            {
              title: '5-Star Reviews',
              value: ratingCounts[5] || 0,
              description: 'Customers who gave 5 stars',
              icon: TrendingUp,
              color: 'bg-emerald-50 text-emerald-600',
            },
          ].map((stat) => {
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
                  <ArrowUpRight size={18} className="text-slate-300" />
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

        {/* Rating Distribution */}
        <section className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-amber-50 p-3 text-amber-500">
                <Star size={22} fill="currentColor" />
              </div>
              <div>
                <h2 className="font-extrabold text-slate-900">
                  Rating Distribution
                </h2>
                <p className="text-xs text-slate-500">
                  Breakdown of your customer ratings
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {ratingDistribution.map((item) => (
                <div
                  key={item.rating}
                  className="flex items-center gap-3"
                >
                  <div className="flex w-12 shrink-0 items-center gap-1 text-sm font-bold text-slate-600">
                    {item.rating}
                    <Star
                      size={13}
                      className="fill-amber-400 text-amber-400"
                    />
                  </div>

                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-amber-400 transition-all"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>

                  <span className="w-9 text-right text-xs font-semibold text-slate-500">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 p-7 text-white shadow-lg shadow-indigo-200">
            <div className="relative z-10">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
                <TrendingUp size={25} />
              </div>

              <p className="text-sm font-semibold text-indigo-100">
                Your Business Reputation
              </p>

              <h2 className="mt-3 text-4xl font-extrabold">
                {loading ? '...' : analytics?.averageRating || '0.0'}
                <span className="ml-2 text-lg font-medium text-indigo-100">
                  / 5.0
                </span>
              </h2>

              <p className="mt-3 max-w-sm text-sm leading-6 text-indigo-100">
                Every customer review helps you understand your service
                quality and improve your business experience.
              </p>

              <Link
                to="/owner/qr-code"
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50"
              >
                <QrCode size={17} />
                Share Your Review QR
                <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border-[30px] border-white/10" />
            <div className="absolute -bottom-24 right-24 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          </div>
        </section>

        {/* Search and Filters */}
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-2">
            <Filter size={19} className="text-indigo-600" />
            <h2 className="font-extrabold text-slate-900">
              Find Customer Reviews
            </h2>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer or comment..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
              />
            </div>

            <div className="relative">
              <Filter
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
              >
                <option value="all">All Ratings</option>
                {[5, 4, 3, 2, 1].map((rating) => (
                  <option key={rating} value={rating}>
                    {rating} Stars
                  </option>
                ))}
              </select>
            </div>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-400">
              Showing {filteredReviews.length} of {allReviews.length} reviews
            </p>

            {(search || ratingFilter !== 'all' || sortOrder !== 'newest') && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-sm font-bold text-indigo-600 hover:text-indigo-800"
              >
                <X size={15} />
                Clear Filters
              </button>
            )}
          </div>
        </section>

        {/* Customer Feedback */}
        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                All Customer Feedback
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Feedback received by your business.
              </p>
            </div>

            <span className="rounded-xl bg-indigo-50 px-3 py-2 text-sm font-bold text-indigo-600">
              {filteredReviews.length} Results
            </span>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-100 bg-white py-20 text-center">
              <RefreshCw
                size={30}
                className="mx-auto animate-spin text-indigo-600"
              />
              <p className="mt-4 text-sm text-slate-500">
                Loading customer reviews...
              </p>
            </div>
          ) : filteredReviews.length === 0 ? (
            <div className="rounded-2xl border border-slate-100 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <MessageSquare size={30} />
              </div>

              <h3 className="mt-5 font-bold text-slate-800">
                No reviews found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try changing your search or rating filter.
              </p>

              {(search || ratingFilter !== 'all') && (
                <button
                  onClick={clearFilters}
                  className="mt-5 font-bold text-indigo-600 hover:text-indigo-800"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReviews.map((review) => (
                <article
                  key={review._id}
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div>
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                          <User size={21} />
                        </div>

                        <div>
                          <h3 className="font-extrabold text-slate-900">
                            {review.customerName || 'Anonymous Customer'}
                          </h3>
                          <p className="text-xs text-slate-400">
                            Customer Feedback
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={17}
                              className={
                                star <= Number(review.rating)
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-200'
                              }
                            />
                          ))}
                        </div>

                        <span className="text-sm font-bold text-slate-700">
                          {review.rating}/5
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 self-start rounded-xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500">
                      <CalendarDays size={14} />
                      {review.createdAt
                        ? new Date(review.createdAt).toLocaleString()
                        : 'Date unavailable'}
                    </div>
                  </div>

                  {review.service && (
                    <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700">
                      <CheckCircle size={14} />
                      Service: {review.service}
                    </div>
                  )}

                  <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
                    {review.comment || 'No written comment provided.'}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 py-6 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} RateLoop. All rights reserved.</p>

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

export default ReviewsDashboard
